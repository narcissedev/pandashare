import { Suspense, type ReactNode } from "react";
import { supabaseAdmin } from "@/lib/supabase-server";
import { formatSize } from "@/lib/format";

function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-emerald-50 text-gray-900 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg space-y-6 text-center">
        <div className="space-y-1">
          <div className="text-5xl">🐼</div>
          <h1 className="text-3xl font-bold">Panda Share</h1>
        </div>
        {children}
      </div>
    </main>
  );
}

export default function DownloadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <Shell>
          <p className="text-gray-500">Chargement...</p>
        </Shell>
      }
    >
      <DownloadContent params={params} />
    </Suspense>
  );
}

async function DownloadContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = supabaseAdmin();

  const { data: share } = await supabase
    .from("shares")
    .select("*")
    .eq("id", id)
    .single();

  const expired = share ? new Date(share.expires_at) < new Date() : false;

  if (!share || expired) {
    return (
      <Shell>
        <div className="space-y-2">
          <p className="text-4xl">😕</p>
          <p className="font-semibold">Ce lien est introuvable ou a expiré.</p>
          <p className="text-sm text-gray-500">
            Demandez à la personne de vous envoyer un nouveau lien.
          </p>
        </div>
      </Shell>
    );
  }

  const { data: signed } = await supabase.storage
    .from("files")
    .createSignedUrl(share.file_path, 3600, { download: share.file_name });

  return (
    <Shell>
      <div className="break-all rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <p className="mb-2 text-3xl">📄</p>
        <p className="font-semibold">{share.file_name}</p>
        <p className="text-sm text-gray-500">{formatSize(share.file_size)}</p>
      </div>

      {signed?.signedUrl ? (
        <a
          href={signed.signedUrl}
          className="block w-full rounded-xl bg-emerald-600 p-3 font-semibold text-white transition hover:bg-emerald-700"
        >
          Télécharger
        </a>
      ) : (
        <p className="text-sm text-red-600">
          Erreur : impossible de préparer le téléchargement.
        </p>
      )}

      <p className="text-xs text-gray-400">Partagé avec Panda Share</p>
    </Shell>
  );
}