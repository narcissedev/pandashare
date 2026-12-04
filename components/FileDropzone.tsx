"use client";

import { formatSize } from "@/lib/format";

type Props = {
  file: File | null;
  onFileChange: (file: File | null) => void;
};

export default function FileDropzone({ file, onFileChange }: Props) {
  return (
    <label
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const dropped = e.dataTransfer.files?.[0];
        if (dropped) onFileChange(dropped);
      }}
      className="block cursor-pointer rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50 p-8 text-center transition hover:bg-emerald-100"
    >
      <input
        type="file"
        className="hidden"
        onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
      />
      {file ? (
        <div className="break-all">
          <p className="font-semibold">{file.name}</p>
          <p className="text-sm text-gray-500">{formatSize(file.size)}</p>
        </div>
      ) : (
        <p className="text-gray-600">
          Glissez un fichier ici ou cliquez pour le choisir
        </p>
      )}
    </label>
  );
}