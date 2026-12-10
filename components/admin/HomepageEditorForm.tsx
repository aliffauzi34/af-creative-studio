"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import type { HomeSectionsContent, WebsiteSettingsData } from "@/lib/defaults";
import ImageUploadField from "@/components/admin/ImageUploadField";

export default function HomepageEditorForm({
  initialSettings,
  initialPage,
}: {
  initialSettings: WebsiteSettingsData;
  initialPage: {
    title: string;
    metaTitle: string;
    metaDescription: string;
    ogImageUrl: string;
    sections: HomeSectionsContent;
    translations?: {
      id?: {
        sections?: Record<string, unknown>;
      };
    };
  };
}) {
  const router = useRouter();
  const [editLang, setEditLang] = useState<"en" | "id">("en");
  const [settings, setSettings] = useState(initialSettings);
  const [sections, setSections] = useState<HomeSectionsContent>(
    initialPage.sections
  );
  const [idSections, setIdSections] = useState<Record<string, string>>(
    Object.fromEntries(
      Object.entries(initialPage.translations?.id?.sections || {}).filter(
        ([, v]) => typeof v === "string"
      ) as [string, string][]
    )
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);

    try {
      const [settingsRes, pageRes] = await Promise.all([
        fetch("/api/admin/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(settings),
        }),
        fetch("/api/admin/pages/home", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: initialPage.title,
            metaTitle: initialPage.metaTitle,
            metaDescription: initialPage.metaDescription,
            ogImageUrl: initialPage.ogImageUrl,
            sections,
            translations: {
              ...(initialPage.translations || {}),
              id: {
                ...(initialPage.translations?.id || {}),
                sections: idSections,
              },
            },
          }),
        }),
      ]);

      if (!settingsRes.ok) {
        const d = (await settingsRes.json()) as { error?: string };
        throw new Error(d.error || "Failed to save hero settings");
      }
      if (!pageRes.ok) {
        const d = (await pageRes.json()) as { error?: string };
        throw new Error(d.error || "Failed to save homepage sections");
      }

      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save changes");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="timecode text-xs uppercase text-accent">
            CMS // LANDING COMPOSITION
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Homepage Editor
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-sm border border-border bg-background p-0.5">
            {(["en", "id"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setEditLang(code)}
                className={`timecode rounded-[2px] px-3 py-1.5 text-xs uppercase ${
                  editLang === code
                    ? "bg-primary text-accent"
                    : "text-secondary hover:text-foreground"
                }`}
              >
                {code.toUpperCase()}
              </button>
            ))}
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
          {saving ? "Saving..." : saved ? "Saved" : "Save Homepage"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {editLang === "id" && (
        <section className="space-y-5 border border-border bg-background p-6">
          <div>
            <p className="timecode text-xs uppercase text-accent">
              INDONESIAN (ID) OVERRIDES
            </p>
            <p className="mt-1 text-xs text-secondary">
              Optional Indonesian copy overrides for the homepage hero and
              sections. Empty fields fall back automatically to the built-in
              Indonesian copy.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(
              [
                ["heroLabel", "Hero Label (ID)", false],
                ["heroTitle", "Hero Headline (ID)", true],
                ["heroDescription", "Hero Description (ID)", true],
                ["heroPrimaryCtaLabel", "Hero Primary CTA (ID)", false],
                ["heroSecondaryCtaLabel", "Hero Secondary CTA (ID)", false],
              ] as const
            ).map(([field, label, multiline]) => (
              <div key={field} className={multiline ? "sm:col-span-2" : ""}>
                <label className="timecode block text-[11px] uppercase text-secondary">
                  {label}
                </label>
                {multiline ? (
                  <textarea
                    rows={2}
                    value={settings.translations?.id?.[field] || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        translations: {
                          ...settings.translations,
                          id: {
                            ...settings.translations?.id,
                            [field]: e.target.value,
                          },
                        },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
                  />
                ) : (
                  <input
                    type="text"
                    value={settings.translations?.id?.[field] || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        translations: {
                          ...settings.translations,
                          id: {
                            ...settings.translations?.id,
                            [field]: e.target.value,
                          },
                        },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
                  />
                )}
              </div>
            ))}
            {(
              [
                ["releasesHeading", "Latest Releases Heading (ID)"],
                ["releasesDescription", "Latest Releases Description (ID)"],
                ["releasesCtaLabel", "Latest Releases CTA (ID)"],
                ["artistsHeading", "Artists Heading (ID)"],
                ["artistsDescription", "Artists Description (ID)"],
                ["distributionHeading", "Distribution Heading (ID)"],
                ["distributionDescription", "Distribution Description (ID)"],
                ["distributionCtaLabel", "Distribution CTA (ID)"],
                ["aboutHeading", "About Heading (ID)"],
                ["aboutBody", "About Body (ID)"],
                ["aboutCtaLabel", "About CTA (ID)"],
                ["finalCtaHeading", "Final CTA Heading (ID)"],
                ["finalCtaDescription", "Final CTA Description (ID)"],
                ["finalCtaLabel", "Final CTA Button (ID)"],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <label className="timecode block text-[11px] uppercase text-secondary">
                  {label}
                </label>
                <input
                  type="text"
                  value={idSections[field] || ""}
                  onChange={(e) =>
                    setIdSections({ ...idSections, [field]: e.target.value })
                  }
                  className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Hero Section */}
      {editLang === "en" && (
      <>
      <section className="space-y-4 border border-border bg-background p-6">
        <h2 className="font-display text-lg font-bold text-foreground">
          01 — Hero Section
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Section Label
            </label>
            <input
              type="text"
              required
              value={settings.heroLabel}
              onChange={(e) =>
                setSettings({ ...settings, heroLabel: e.target.value })
              }
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Headline (line breaks supported)
            </label>
            <textarea
              rows={2}
              required
              value={settings.heroTitle}
              onChange={(e) =>
                setSettings({ ...settings, heroTitle: e.target.value })
              }
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="timecode block text-[11px] uppercase text-secondary">
              Hero Description
            </label>
            <textarea
              rows={3}
              required
              value={settings.heroDescription}
              onChange={(e) =>
                setSettings({ ...settings, heroDescription: e.target.value })
              }
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Primary CTA Label
            </label>
            <input
              type="text"
              required
              value={settings.heroPrimaryCtaLabel}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  heroPrimaryCtaLabel: e.target.value,
                })
              }
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Primary CTA Link
            </label>
            <input
              type="text"
              required
              value={settings.heroPrimaryCtaHref}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  heroPrimaryCtaHref: e.target.value,
                })
              }
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Secondary CTA Label
            </label>
            <input
              type="text"
              required
              value={settings.heroSecondaryCtaLabel}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  heroSecondaryCtaLabel: e.target.value,
                })
              }
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Secondary CTA Link
            </label>
            <input
              type="text"
              required
              value={settings.heroSecondaryCtaHref}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  heroSecondaryCtaHref: e.target.value,
                })
              }
              className="focus-ring mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <ImageUploadField
              label="Hero Right-Side Artwork (Leave blank to show editorial vinyl plate)"
              purpose="page"
              value={settings.heroArtworkUrl}
              onChange={(url) =>
                setSettings({ ...settings, heroArtworkUrl: url })
              }
            />
          </div>
        </div>
      </section>

      {/* Latest Releases Section */}
      <section className="space-y-4 border border-border bg-background p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-foreground">
            02 — Latest Releases Section
          </h2>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={sections.releasesVisible}
              onChange={(e) =>
                setSections({ ...sections, releasesVisible: e.target.checked })
              }
            />
            Visible on Homepage
          </label>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Label
            </label>
            <input
              type="text"
              value={sections.releasesLabel}
              onChange={(e) =>
                setSections({ ...sections, releasesLabel: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Heading
            </label>
            <input
              type="text"
              value={sections.releasesHeading}
              onChange={(e) =>
                setSections({ ...sections, releasesHeading: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Description
            </label>
            <input
              type="text"
              value={sections.releasesDescription}
              onChange={(e) =>
                setSections({
                  ...sections,
                  releasesDescription: e.target.value,
                })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              CTA Label
            </label>
            <input
              type="text"
              value={sections.releasesCtaLabel}
              onChange={(e) =>
                setSections({ ...sections, releasesCtaLabel: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Artists Section */}
      <section className="space-y-4 border border-border bg-background p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-foreground">
            03 — Our Artists Section
          </h2>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={sections.artistsVisible}
              onChange={(e) =>
                setSections({ ...sections, artistsVisible: e.target.checked })
              }
            />
            Visible on Homepage
          </label>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Label
            </label>
            <input
              type="text"
              value={sections.artistsLabel}
              onChange={(e) =>
                setSections({ ...sections, artistsLabel: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Heading
            </label>
            <textarea
              rows={2}
              value={sections.artistsHeading}
              onChange={(e) =>
                setSections({ ...sections, artistsHeading: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="timecode block text-[11px] uppercase text-secondary">
              Description
            </label>
            <input
              type="text"
              value={sections.artistsDescription}
              onChange={(e) =>
                setSections({ ...sections, artistsDescription: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Distribution Section */}
      <section className="space-y-4 border border-border bg-background p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-foreground">
            04 — Music Distribution Section
          </h2>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={sections.distributionVisible}
              onChange={(e) =>
                setSections({
                  ...sections,
                  distributionVisible: e.target.checked,
                })
              }
            />
            Visible on Homepage
          </label>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Label
            </label>
            <input
              type="text"
              value={sections.distributionLabel}
              onChange={(e) =>
                setSections({ ...sections, distributionLabel: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Heading
            </label>
            <input
              type="text"
              value={sections.distributionHeading}
              onChange={(e) =>
                setSections({
                  ...sections,
                  distributionHeading: e.target.value,
                })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="timecode block text-[11px] uppercase text-secondary">
              Description
            </label>
            <textarea
              rows={2}
              value={sections.distributionDescription}
              onChange={(e) =>
                setSections({
                  ...sections,
                  distributionDescription: e.target.value,
                })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="timecode block text-[11px] uppercase text-secondary">
              Submission Process Summary
            </label>
            <textarea
              rows={2}
              value={sections.distributionProcessSummary}
              onChange={(e) =>
                setSections({
                  ...sections,
                  distributionProcessSummary: e.target.value,
                })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              CTA Label
            </label>
            <input
              type="text"
              value={sections.distributionCtaLabel}
              onChange={(e) =>
                setSections({
                  ...sections,
                  distributionCtaLabel: e.target.value,
                })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              CTA Destination
            </label>
            <input
              type="text"
              value={sections.distributionCtaHref}
              onChange={(e) =>
                setSections({
                  ...sections,
                  distributionCtaHref: e.target.value,
                })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="space-y-4 border border-border bg-background p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-foreground">
            05 — About the Label Section
          </h2>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={sections.aboutVisible}
              onChange={(e) =>
                setSections({ ...sections, aboutVisible: e.target.checked })
              }
            />
            Visible on Homepage
          </label>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Label
            </label>
            <input
              type="text"
              value={sections.aboutLabel}
              onChange={(e) =>
                setSections({ ...sections, aboutLabel: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Heading
            </label>
            <textarea
              rows={2}
              value={sections.aboutHeading}
              onChange={(e) =>
                setSections({ ...sections, aboutHeading: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="timecode block text-[11px] uppercase text-secondary">
              Body Copy
            </label>
            <textarea
              rows={4}
              value={sections.aboutBody}
              onChange={(e) =>
                setSections({ ...sections, aboutBody: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              CTA Label
            </label>
            <input
              type="text"
              value={sections.aboutCtaLabel}
              onChange={(e) =>
                setSections({ ...sections, aboutCtaLabel: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              CTA Destination
            </label>
            <input
              type="text"
              value={sections.aboutCtaHref}
              onChange={(e) =>
                setSections({ ...sections, aboutCtaHref: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <ImageUploadField
              label="About Section Image (Optional)"
              purpose="page"
              value={sections.aboutImageUrl}
              onChange={(url) => setSections({ ...sections, aboutImageUrl: url })}
            />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="space-y-4 border border-border bg-background p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-foreground">
            06 — Final CTA Section
          </h2>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={sections.finalCtaVisible}
              onChange={(e) =>
                setSections({ ...sections, finalCtaVisible: e.target.checked })
              }
            />
            Visible on Homepage
          </label>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Heading
            </label>
            <input
              type="text"
              value={sections.finalCtaHeading}
              onChange={(e) =>
                setSections({ ...sections, finalCtaHeading: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              Description
            </label>
            <input
              type="text"
              value={sections.finalCtaDescription}
              onChange={(e) =>
                setSections({
                  ...sections,
                  finalCtaDescription: e.target.value,
                })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              CTA Label
            </label>
            <input
              type="text"
              value={sections.finalCtaLabel}
              onChange={(e) =>
                setSections({ ...sections, finalCtaLabel: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="timecode block text-[11px] uppercase text-secondary">
              CTA Destination
            </label>
            <input
              type="text"
              value={sections.finalCtaHref}
              onChange={(e) =>
                setSections({ ...sections, finalCtaHref: e.target.value })
              }
              className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>
      </>
      )}
    </form>
  );
}
