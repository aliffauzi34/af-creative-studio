"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import type { WebsiteSettingsData } from "@/lib/defaults";
import ImageUploadField from "@/components/admin/ImageUploadField";

export interface PageSeoItem {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  ogImageUrl: string;
  sections: Record<string, unknown>;
}

export default function SeoSettingsForm({
  initialSettings,
  initialPages,
}: {
  initialSettings: WebsiteSettingsData;
  initialPages: PageSeoItem[];
}) {
  const router = useRouter();
  const [settings, setSettings] = useState(initialSettings);
  const [pages, setPages] = useState<PageSeoItem[]>(initialPages);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);

    try {
      const settingsRes = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!settingsRes.ok) {
        const d = (await settingsRes.json()) as { error?: string };
        throw new Error(d.error || "Failed to update global SEO settings");
      }

      for (const page of pages) {
        const res = await fetch(`/api/admin/pages/${page.slug}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: page.title,
            metaTitle: page.metaTitle,
            metaDescription: page.metaDescription,
            ogImageUrl: page.ogImageUrl,
            sections: page.sections,
          }),
        });
        if (!res.ok) {
          const d = (await res.json()) as { error?: string };
          throw new Error(
            d.error || `Failed to update SEO for /${page.slug}`
          );
        }
      }

      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save SEO settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="timecode text-xs uppercase text-accent">
            CMS // SEARCH &amp; OPEN GRAPH
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            SEO Settings
          </h1>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-sm bg-primary px-6 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-ink disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : saved ? (
            <Check className="h-4 w-4 text-accent" />
          ) : null}
          {saving ? "Saving..." : saved ? "Saved" : "Save SEO Settings"}
        </button>
      </div>

      {error && (
        <div className="rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <section className="space-y-4 border border-border bg-background p-6">
        <h2 className="font-display text-lg font-bold">
          Global Label SEO Defaults
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Default Title
            </label>
            <input
              type="text"
              required
              value={settings.seoTitle}
              onChange={(e) =>
                setSettings({ ...settings, seoTitle: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Canonical Base URL
            </label>
            <input
              type="url"
              required
              value={settings.canonicalBaseUrl}
              onChange={(e) =>
                setSettings({ ...settings, canonicalBaseUrl: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="timecode block text-[11px] uppercase text-secondary">
              Default Meta Description
            </label>
            <textarea
              rows={2}
              required
              value={settings.seoDescription}
              onChange={(e) =>
                setSettings({ ...settings, seoDescription: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="timecode block text-[11px] uppercase text-secondary">
              Keywords (comma separated)
            </label>
            <input
              type="text"
              value={settings.seoKeywords}
              onChange={(e) =>
                setSettings({ ...settings, seoKeywords: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <ImageUploadField
              label="Global Open Graph Share Image"
              purpose="brand"
              value={settings.ogImageUrl}
              onChange={(url) => setSettings({ ...settings, ogImageUrl: url })}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4 border border-border bg-background p-6">
        <h2 className="font-display text-lg font-bold">
          Per-Page Metadata Overrides
        </h2>
        <div className="space-y-5">
          {pages.map((p, idx) => (
            <div
              key={p.slug}
              className="space-y-3 border border-border bg-muted/30 p-4"
            >
              <p className="timecode text-xs font-semibold uppercase text-foreground">
                /{p.slug === "home" ? "" : p.slug} ({p.title})
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="timecode text-[10px] uppercase text-secondary">
                    Meta Title
                  </label>
                  <input
                    type="text"
                    value={p.metaTitle}
                    onChange={(e) => {
                      const next = [...pages];
                      next[idx] = { ...next[idx], metaTitle: e.target.value };
                      setPages(next);
                    }}
                    className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="timecode text-[10px] uppercase text-secondary">
                    Meta Description
                  </label>
                  <input
                    type="text"
                    value={p.metaDescription}
                    onChange={(e) => {
                      const next = [...pages];
                      next[idx] = {
                        ...next[idx],
                        metaDescription: e.target.value,
                      };
                      setPages(next);
                    }}
                    className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
