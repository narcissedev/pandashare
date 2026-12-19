import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { supabaseAdmin } from "@/lib/supabase-server";

const MAX_SIZE = 50 * 1024 * 1024; // 50 Mo

const EXPIRY_OPTIONS: Record<string, number> = {
  "1h": 60 * 60 * 1000,
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
};

export async function POST(request: Request) {
  const { fileName, fileSize, expiresIn } = await request.json();

  if (!fileName || typeof fileName !== "string" || !fileSize) {
    return NextResponse.json({ error: "Fichier invalide" }, { status: 400 });
  }
  if (fileSize > MAX_SIZE) {
    return NextResponse.json(
      { error: "Fichier trop gros (max 50 Mo)" },
      { status: 413 }
    );
  }

  const duration =
    typeof expiresIn === "string" && Object.hasOwn(EXPIRY_OPTIONS, expiresIn)
      ? EXPIRY_OPTIONS[expiresIn]
      : EXPIRY_OPTIONS["24h"];

  const id = randomBytes(9).toString("base64url");
  const supabase = supabaseAdmin();

  const { data, error } = await supabase.storage
    .from("files")
    .createSignedUploadUrl(id);

  if (error || !data) {
    console.error("Erreur Supabase storage:", error);
    return NextResponse.json(
      { error: "Impossible d'envoyer le fichier. Réessayez plus tard." },
      { status: 500 }
    );
  }

  const expiresAt = new Date(Date.now() + duration).toISOString();

  const { error: dbError } = await supabase.from("shares").insert({
    id,
    file_path: id,
    file_name: fileName,
    file_size: fileSize,
    expires_at: expiresAt,
  });

  if (dbError) {
    console.error("Erreur Supabase base de données:", dbError);
    return NextResponse.json(
      { error: "Impossible de créer le lien. Réessayez plus tard." },
      { status: 500 }
    );
  }

  return NextResponse.json({ id, path: data.path, token: data.token });
}