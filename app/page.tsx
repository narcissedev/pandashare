"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import FileDropzone from "@/components/FileDropzone";
import LinkCard from "@/components/LinkCard";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [expiresIn, setExpiresIn] = useState("24h");
  const [status, setStatus] = useState("");
  const [link, setLink] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleUpload() {
    if (!file) return;
    setLoading(true);
    setLink("");
    setStatus("Préparation...");

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          fileSize: file.size,
          expiresIn,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");

      setStatus("Envoi du fichier...");
      const { error } = await supabase.storage
        .from("files")
        .uploadToSignedUrl(data.path, data.token, file);
      if (error) throw new Error(error.message);

      setLink(`${window.location.origin}/d/${data.id}`);
      setStatus("");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-emerald-50 text-gray-900 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg space-y-6">
        <div className="text-center space-y-1">
          <div className="text-5xl">🐼</div>
          <h1 className="text-3xl font-bold">Panda Share</h1>
          <p className="text-gray-500">
            Envoyez un fichier et partagez un lien sécurisé.
          </p>
        </div>

        <FileDropzone file={file} onFileChange={setFile} />

        <div className="space-y-1 text-left">
          <label className="text-sm font-medium" htmlFor="expires">
            Expiration du lien
          </label>
          <select
            id="expires"
            value={expiresIn}
            onChange={(e) => setExpiresIn(e.target.value)}
            className="block w-full rounded-xl border border-gray-300 bg-white p-3"
          >
            <option value="1h">1 heure</option>
            <option value="24h">24 heures</option>
            <option value="7d">7 jours</option>
          </select>
        </div>

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="w-full rounded-xl bg-emerald-600 p-3 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          {loading ? "Envoi en cours..." : "Envoyer"}
        </button>

        {status && <p className="text-center text-sm text-gray-600">{status}</p>}

        {link && <LinkCard link={link} />}

        <p className="text-center text-xs text-gray-400">
          Taille maximale : 50 Mo.
        </p>
      </div>
    </main>
  );
}