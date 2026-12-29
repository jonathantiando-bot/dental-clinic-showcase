"use client";

import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
}

export function ImageUploadField({ label, value, onChange }: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr(null);
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Échec du téléversement.");
        return;
      }
      onChange(data.url);
    } catch {
      setErr("Erreur lors du téléversement.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
        {label}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/clinic/... ou /uploads/..."
          className="flex-1 rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm text-[#213A36] focus:border-[#567C72] focus:bg-white focus:outline-none"
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#D8C9AE] bg-white px-4 py-2.5 text-xs font-semibold text-[#213A36] hover:bg-[#F1EFE8] disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Upload className="h-3.5 w-3.5 text-[#567C72]" />
          )}
          {uploading ? "Envoi..." : "Importer"}
        </button>
      </div>
      {err && <p className="text-xs text-[#8C362C]">{err}</p>}
      {value && (
        <div className="mt-2 h-20 w-28 overflow-hidden rounded-lg border border-[#E4DFD3] bg-[#F1EFE8]">
          <img src={value} alt="Aperçu" className="h-full w-full object-cover" />
        </div>
      )}
    </div>
  );
}
