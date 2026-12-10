"use client";

import { useState } from "react";
import { Loader2, Upload, X } from "lucide-react";
import { uploadFileWithSignature } from "@/lib/client-upload";

export default function ImageUploadField({
  label,
  value,
  onChange,
  purpose,
  hint,
  previewClass = "h-16 w-16 object-cover",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  purpose: "brand" | "cover" | "artist" | "page";
  hint?: string;
  previewClass?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    setProgress(0);

    try {
      const receipt = await uploadFileWithSignature({
        signatureEndpoint: "/api/admin/upload-signature",
        purpose,
        file,
        onProgress: setProgress,
      });

      if (receipt.secureUrl) {
        onChange(receipt.secureUrl);
      } else {
        throw new Error("Upload completed without public URL");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-2 border border-border bg-muted/30 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="timecode text-[11px] uppercase text-secondary">
          {label}
        </span>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-[11px] text-secondary hover:text-red-700"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {value && (
          <div className="shrink-0 overflow-hidden border border-border bg-background p-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt={label} className={previewClass} />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="https://... or /logo.png"
              className="focus-ring min-w-[180px] flex-1 rounded-sm border border-border bg-background px-3 py-1.5 text-xs text-foreground"
            />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition hover:border-foreground">
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? `${progress}%` : "Upload"}</span>
              <input
                type="file"
                accept="image/*,.ico"
                onChange={handleFile}
                disabled={uploading}
                className="sr-only"
              />
            </label>
          </div>
          {hint && <p className="text-[11px] text-secondary">{hint}</p>}
          {error && <p className="text-[11px] text-red-700">{error}</p>}
        </div>
      </div>
    </div>
  );
}
