"use client";

import { useState } from "react";

type Props = {
  link: string;
};

export default function LinkCard({ link }: Props) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
      <p className="text-center font-semibold">✅ Fichier envoyé !</p>
      <a
        href={link}
        className="block break-all text-center text-sm text-emerald-700 underline"
      >
        {link}
      </a>
      <button
        onClick={copyLink}
        className="w-full rounded-lg border border-emerald-600 p-2 text-emerald-700 transition hover:bg-emerald-100"
      >
        {copied ? "Lien copié ✓" : "Copier le lien"}
      </button>
    </div>
  );
}