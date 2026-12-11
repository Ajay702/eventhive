"use client";

import { useId, useState } from "react";
import { uploadFile } from "@/lib/client-api";
import { ImagePlus, X } from "lucide-react";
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
          "group relative flex cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50/70 text-sm text-slate-500 transition hover:border-brand-400 hover:bg-brand-50/50",
          aspect === "wide" ? "aspect-[3/1] w-full" : "h-24 w-24",
        )}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-1.5 px-2 text-center">
            {!busy && (
              <>
                <ImagePlus className="size-5 text-slate-400 transition group-hover:text-brand-500" aria-hidden />
                <span className="text-xs font-medium">{label}</span>
              </>
            )}
          </span>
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
          <button type="button" className="inline-flex items-center gap-1 text-red-600 hover:underline" onClick={() => onChange(null)}>
            <X className="size-3" aria-hidden /> Remove
          </button>
        )}
        {error ? <span className="text-red-600">{error}</span> : <span className="text-slate-400">PNG, JPG, WEBP or GIF · max 5 MB</span>}
      </div>
    </div>
  );
}
