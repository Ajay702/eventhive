"use client";

import { useId, useState } from "react";
import { uploadFile } from "@/lib/client-api";
import { cn, Spinner } from "./ui";

/** Click-to-upload image picker with preview. Value is the uploaded file URL. */
export function ImageUpload({
  value,
  onChange,
  label = "Upload image",
  aspect = "wide",
  className,
}: {
  value: string | null | undefined;
  onChange: (url: string | null) => void;
  label?: string;
  aspect?: "wide" | "square";
  className?: string;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onChange(await uploadFile(file, "image"));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={cn(
          "relative flex cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500 transition hover:border-brand-500 hover:bg-brand-50",
          aspect === "wide" ? "aspect-[3/1] w-full" : "h-24 w-24",
        )}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="px-2 text-center">{busy ? "" : `＋ ${label}`}</span>
        )}
        {busy && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70">
            <Spinner />
          </span>
        )}
        <input
          id={id}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="sr-only"
          onChange={(e) => {
            onFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      <div className="mt-1 flex items-center gap-3 text-xs">
        {value && (
          <button type="button" className="text-red-600 hover:underline" onClick={() => onChange(null)}>
            Remove
          </button>
        )}
        {error ? <span className="text-red-600">{error}</span> : <span className="text-slate-400">PNG, JPG, WEBP or GIF · max 5 MB</span>}
      </div>
    </div>
  );
}
