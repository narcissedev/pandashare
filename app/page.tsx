"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [expiresIn, setExpiresIn] = useState("24h");
  const [status, setStatus] = useState("");
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleUpload() {
    if (!file) return;
    setLoading(true);
    setLink("");
    setCopied(false);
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
      setStatus("Terminé !");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-4 text-center">
        <h1 className="text-3xl font-bold">🐼 Panda Share</h1>
        <p className="text-sm opacity-80">
          Envoyez un fichier et partagez un lien sécurisé.
        </p>

        <input
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="block w-full border rounded p-2"
        />

        <div className="text-left space-y-1">
          <label className="text-sm font-medium" htmlFor="expires">
            Expiration du lien
          </label>
          <select
            id="expires"
            value={expiresIn}
            onChange={(e) => setExpiresIn(e.target.value)}
            className="block w-full border rounded p-2 bg-transparent"
          >
            <option value="1h">1 heure</option>
            <option value="24h">24 heures</option>
            <option value="7d">7 jours</option>
          </select>
        </div>

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="w-full rounded bg-black text-white p-3 font-medium disabled:opacity-50"
        >
          {loading ? "Envoi en cours..." : "Envoyer"}
        </button>

        {status && <p className="text-sm">{status}</p>}

        {link && (
          <div className="border rounded p-3 space-y-2 break-all">
            <p className="text-sm">Votre lien :</p>
            <a href={link} className="underline block text-sm">
              {link}
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="w-full rounded border p-2 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              {copied ? " Copié !" : "Copier le lien"}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}