import { Suspense } from "react";
import { supabaseAdmin } from "@/lib/supabase-server";

function formatSize(bytes: number | null) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + " Ko";
  return (bytes / (1024 * 1024)).toFixed(1) + " Mo";
}

export default function DownloadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center p-6">
          <p>Chargement...</p>
        </main>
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
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">🐼 Panda Share</h1>
          <p>Ce lien est introuvable ou a expiré.</p>
        </div>
      </main>
    );
  }

  const { data: signed } = await supabase.storage
    .from("files")
    .createSignedUrl(share.file_path, 3600, { download: share.file_name });

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-4 text-center">
        <h1 className="text-3xl font-bold">🐼 Panda Share</h1>
        <div className="border rounded p-4 break-all">
          <p className="font-semibold">{share.file_name}</p>
          <p className="text-sm">{formatSize(share.file_size)}</p>
        </div>

        {signed?.signedUrl ? (
          <a
            href={signed.signedUrl}
            className="block w-full rounded bg-black text-white p-3"
          >
            Télécharger
          </a>
        ) : (
          <p>Erreur : impossible de préparer le téléchargement.</p>
        )}
      </div>
    </main>
  );
}