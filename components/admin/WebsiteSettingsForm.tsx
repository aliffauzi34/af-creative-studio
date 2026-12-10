"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Plus, Trash2 } from "lucide-react";
import type { WebsiteSettingsData } from "@/lib/defaults";
import ImageUploadField from "@/components/admin/ImageUploadField";

export default function WebsiteSettingsForm({
  initialSettings,
}: {
  initialSettings: WebsiteSettingsData;
}) {
  const router = useRouter();
  const [form, setForm] = useState<WebsiteSettingsData>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Failed to save settings");
      }
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="timecode text-xs uppercase text-accent">
            CMS // BRAND &amp; SITE CONFIGURATION
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Website Settings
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
          {saving ? "Saving..." : saved ? "Saved" : "Save Settings"}
        </button>
      </div>

      {error && (
        <div className="rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Brand Identity */}
      <section className="space-y-5 border border-border bg-background p-6">
        <h2 className="font-display text-lg font-bold text-foreground">
          Brand Identity
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Website Name
            </label>
            <input
              type="text"
              required
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Tagline
            </label>
            <input
              type="text"
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="timecode block text-[11px] uppercase text-secondary">
              Brand Description
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Brand Assets */}
      <section className="space-y-4 border border-border bg-background p-6">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">
            Brand Logos, Favicon &amp; Open Graph
          </h2>
          <p className="mt-1 text-xs text-secondary">
            Replacing logos or the favicon updates the live public website
            immediately.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ImageUploadField
            label="Primary Logo"
            purpose="brand"
            value={form.primaryLogoUrl}
            onChange={(url) => setForm({ ...form, primaryLogoUrl: url })}
            previewClass="h-10 w-auto object-contain"
          />
          <ImageUploadField
            label="Dark Logo (Light Header)"
            purpose="brand"
            value={form.darkLogoUrl}
            onChange={(url) => setForm({ ...form, darkLogoUrl: url })}
            previewClass="h-10 w-auto object-contain"
          />
          <ImageUploadField
            label="Light Logo (Dark Footer / Sidebar)"
            purpose="brand"
            value={form.lightLogoUrl}
            onChange={(url) => setForm({ ...form, lightLogoUrl: url })}
            previewClass="h-10 w-auto bg-primary-ink p-1.5 object-contain"
          />
          <ImageUploadField
            label="Favicon (.ico, .png, .svg)"
            purpose="brand"
            value={form.faviconUrl}
            onChange={(url) => setForm({ ...form, faviconUrl: url })}
            previewClass="h-8 w-8 object-contain"
          />
          <div className="lg:col-span-2">
            <ImageUploadField
              label="Default Open Graph Image"
              purpose="brand"
              value={form.ogImageUrl}
              onChange={(url) => setForm({ ...form, ogImageUrl: url })}
              hint="Recommended 1200x630px for social link previews"
              previewClass="h-14 w-24 object-cover"
            />
          </div>
        </div>
      </section>

      {/* Visual Palette */}
      <section className="space-y-4 border border-border bg-background p-6">
        <h2 className="font-display text-lg font-bold text-foreground">
          Visual Theme Tokens
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {(
            [
              ["primaryColor", "Primary / Navy Color"],
              ["accentColor", "Accent / Yellow Color"],
              ["backgroundColor", "Background Color"],
            ] as const
          ).map(([field, label]) => (
            <div key={field} className="border border-border p-3.5">
              <label className="timecode block text-[11px] uppercase text-secondary">
                {label}
              </label>
              <div className="mt-2 flex items-center gap-2.5">
                <input
                  type="color"
                  value={form[field]}
                  onChange={(e) =>
                    setForm({ ...form, [field]: e.target.value })
                  }
                  className="h-9 w-12 cursor-pointer border border-border bg-background p-0.5"
                />
                <input
                  type="text"
                  value={form[field]}
                  onChange={(e) =>
                    setForm({ ...form, [field]: e.target.value })
                  }
                  pattern="^#[0-9a-fA-F]{6}$"
                  className="timecode focus-ring flex-1 rounded-sm border border-border px-2.5 py-1.5 text-xs uppercase"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact & Social */}
      <section className="space-y-5 border border-border bg-background p-6">
        <h2 className="font-display text-lg font-bold text-foreground">
          Contact &amp; Label Social Channels
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Contact Email
            </label>
            <input
              type="email"
              required
              value={form.contactEmail}
              onChange={(e) =>
                setForm({ ...form, contactEmail: e.target.value })
              }
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Business Phone (Optional)
            </label>
            <input
              type="text"
              value={form.businessPhone}
              onChange={(e) =>
                setForm({ ...form, businessPhone: e.target.value })
              }
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Location (Optional)
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Instagram URL
            </label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) =>
                setForm({ ...form, instagramUrl: e.target.value })
              }
              placeholder="https://instagram.com/..."
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              YouTube URL
            </label>
            <input
              type="url"
              value={form.youtubeUrl}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              placeholder="https://youtube.com/..."
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              TikTok URL
            </label>
            <input
              type="url"
              value={form.tiktokUrl}
              onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })}
              placeholder="https://tiktok.com/@..."
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Spotify Label Profile URL
            </label>
            <input
              type="url"
              value={form.spotifyUrl}
              onChange={(e) => setForm({ ...form, spotifyUrl: e.target.value })}
              placeholder="https://open.spotify.com/..."
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-2 border-t border-border pt-4">
          <div className="flex items-center justify-between">
            <span className="timecode text-[11px] uppercase text-secondary">
              Additional Social Links
            </span>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  otherSocialLinks: [
                    ...form.otherSocialLinks,
                    { label: "", url: "" },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-sm border border-border px-2.5 py-1 text-xs font-medium hover:border-foreground"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Channel
            </button>
          </div>
          {form.otherSocialLinks.map((link, idx) => (
            <div key={idx} className="flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="Label (e.g. SoundCloud)"
                value={link.label}
                onChange={(e) => {
                  const next = [...form.otherSocialLinks];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setForm({ ...form, otherSocialLinks: next });
                }}
                className="w-40 rounded-sm border border-border px-2.5 py-1.5 text-xs"
              />
              <input
                type="url"
                placeholder="https://..."
                value={link.url}
                onChange={(e) => {
                  const next = [...form.otherSocialLinks];
                  next[idx] = { ...next[idx], url: e.target.value };
                  setForm({ ...form, otherSocialLinks: next });
                }}
                className="flex-1 rounded-sm border border-border px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    otherSocialLinks: form.otherSocialLinks.filter(
                      (_, i) => i !== idx
                    ),
                  })
                }
                className="rounded-sm border border-border p-1.5 text-secondary hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Footer Content */}
      <section className="space-y-5 border border-border bg-background p-6">
        <h2 className="font-display text-lg font-bold text-foreground">
          Footer Configuration
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="timecode block text-[11px] uppercase text-secondary">
              Footer Brand Description
            </label>
            <textarea
              rows={2}
              required
              value={form.footerDescription}
              onChange={(e) =>
                setForm({ ...form, footerDescription: e.target.value })
              }
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="timecode block text-[11px] uppercase text-secondary">
              Copyright Line (use {"{year}"} for automatic current year)
            </label>
            <input
              type="text"
              required
              value={form.footerCopyright}
              onChange={(e) =>
                setForm({ ...form, footerCopyright: e.target.value })
              }
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Indonesian Translations */}
        <div className="space-y-4 border-t border-border pt-5">
          <div>
            <p className="timecode text-[11px] uppercase text-accent">
              Indonesian (ID) Brand &amp; Footer Overrides (Optional)
            </p>
            <p className="mt-1 text-xs text-secondary">
              Leave blank to use the built-in Indonesian label defaults.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Tagline (ID)
              </label>
              <input
                type="text"
                value={form.translations?.id?.tagline || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    translations: {
                      ...form.translations,
                      id: {
                        ...form.translations?.id,
                        tagline: e.target.value,
                      },
                    },
                  })
                }
                placeholder="Musik Independen. Visi Kreatif."
                className="focus-ring mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Footer Copyright (ID)
              </label>
              <input
                type="text"
                value={form.translations?.id?.footerCopyright || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    translations: {
                      ...form.translations,
                      id: {
                        ...form.translations?.id,
                        footerCopyright: e.target.value,
                      },
                    },
                  })
                }
                placeholder="© {year} AF Creative Studio. Hak cipta dilindungi."
                className="focus-ring mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                Brand Description (ID)
              </label>
              <textarea
                rows={2}
                value={form.translations?.id?.description || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    translations: {
                      ...form.translations,
                      id: {
                        ...form.translations?.id,
                        description: e.target.value,
                      },
                    },
                  })
                }
                className="focus-ring mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                Footer Description (ID)
              </label>
              <textarea
                rows={2}
                value={form.translations?.id?.footerDescription || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    translations: {
                      ...form.translations,
                      id: {
                        ...form.translations?.id,
                        footerDescription: e.target.value,
                      },
                    },
                  })
                }
                className="focus-ring mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-border pt-4">
          <div className="flex items-center justify-between">
            <span className="timecode text-[11px] uppercase text-secondary">
              Footer Links
            </span>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  footerLinks: [
                    ...form.footerLinks,
                    { label: "", href: "/", openInNewTab: false },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-sm border border-border px-2.5 py-1 text-xs font-medium hover:border-foreground"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Link
            </button>
          </div>
          {form.footerLinks.map((link, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                placeholder="Label"
                value={link.label}
                onChange={(e) => {
                  const next = [...form.footerLinks];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setForm({ ...form, footerLinks: next });
                }}
                className="w-40 rounded-sm border border-border px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="/path or https://..."
                value={link.href}
                onChange={(e) => {
                  const next = [...form.footerLinks];
                  next[idx] = { ...next[idx], href: e.target.value };
                  setForm({ ...form, footerLinks: next });
                }}
                className="flex-1 rounded-sm border border-border px-2.5 py-1.5 text-xs"
              />
              <label className="flex items-center gap-1 text-xs text-secondary">
                <input
                  type="checkbox"
                  checked={Boolean(link.openInNewTab)}
                  onChange={(e) => {
                    const next = [...form.footerLinks];
                    next[idx] = {
                      ...next[idx],
                      openInNewTab: e.target.checked,
                    };
                    setForm({ ...form, footerLinks: next });
                  }}
                />
                New tab
              </label>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    footerLinks: form.footerLinks.filter((_, i) => i !== idx),
                  })
                }
                className="rounded-sm border border-border p-1.5 text-secondary hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
