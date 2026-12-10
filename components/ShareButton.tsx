"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export default function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // user cancelled or unsupported — fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="focus-ring inline-flex items-center gap-1.5 rounded-sm border border-border px-3.5 py-1.5 text-[12px] font-medium text-foreground transition hover:border-foreground"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-accent" />
          Link Copied
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" />
          Share Release
        </>
      )}
    </button>
  );
}
