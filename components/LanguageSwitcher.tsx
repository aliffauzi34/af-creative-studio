"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n";

export default function LanguageSwitcher({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  async function switchLocale(next: Locale) {
    if (next === locale) return;
    try {
      await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: next }),
      });
    } catch {
      // ignore network failure
    }
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={`inline-flex items-center rounded-sm border border-border bg-background p-0.5 ${
        isPending ? "opacity-60" : ""
      }`}
    >
      {(["en", "id"] as const).map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            disabled={isPending}
            onClick={() => switchLocale(code)}
            aria-pressed={active}
            className={`focus-ring timecode rounded-[2px] px-2 py-1 text-[10.5px] font-medium uppercase transition ${
              active
                ? "bg-primary text-accent"
                : "text-secondary hover:text-foreground"
            }`}
          >
            {code.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
