"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { getMessages, type Locale } from "@/lib/i18n";

export default function ShareButton({
  title,
  locale = "en",
}: {
  title: string;
  locale?: Locale;
}) {
  const [copied, setCopied] = useState(false);
  const t = getMessages(locale);

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // user cancelled or unsupported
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
          {t.common.linkCopied}
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" />
          {t.common.shareRelease}
        </>
      )}
    </button>
  );
}
