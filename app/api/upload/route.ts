import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { supabaseAdmin } from "@/lib/supabase-server";

const MAX_SIZE = 50 * 1024 * 1024; // 50 Mo

const EXPIRATION_HOURS: Record<string, number> = {
  "1h": 1,
  "24h": 24,
  "7d": 24 * 7,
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

  const hours = EXPIRATION_HOURS[expiresIn] ?? 24 * 7;
  const id = randomBytes(9).toString("base64url");
  const supabase = supabaseAdmin();

  const { data, error } = await supabase.storage
    .from("files")
    .createSignedUploadUrl(id);

  if (error || !data) {
    console.error("Erreur Supabase storage:", error);
    return NextResponse.json(
      { error: "Erreur de stockage : " + (error?.message ?? "inconnue") },
      { status: 500 }
    );
  }

  const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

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
      { error: "Erreur de base de données : " + dbError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ id, path: data.path, token: data.token });
}