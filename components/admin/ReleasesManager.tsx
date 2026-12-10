"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Edit2,
  ExternalLink,
  Loader2,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import ImageUploadField from "@/components/admin/ImageUploadField";
import { formatReleaseDate, slugify } from "@/lib/slug";

export interface AdminReleaseItem {
  id: string;
  title: string;
  slug: string;
  artistId: string;
  artistName: string;
  collaboratorIds: string[];
  releaseType: "SINGLE" | "EP" | "ALBUM";
  releaseDate: string;
  genre: string;
  description: string;
  coverArtworkUrl: string;
  catalogNumber: string;
  songwriterCredits: string;
  producerCredits: string;
  spotifyUrl: string;
  appleMusicUrl: string;
  youtubeUrl: string;
  otherStreamingLinks: { platform: string; url: string }[];
  tracklist: { number: number; title: string; duration?: string }[];
  translations?: {
    id?: {
      description?: string;
      genre?: string;
    };
  };
  featured: boolean;
  published: boolean;
}

const EMPTY_RELEASE = (defaultArtistId: string) => ({
  title: "",
  slug: "",
  artistId: defaultArtistId,
  collaboratorIds: [] as string[],
  releaseType: "SINGLE" as "SINGLE" | "EP" | "ALBUM",
  releaseDate: new Date().toISOString().slice(0, 10),
  genre: "",
  description: "",
  coverArtworkUrl: "",
  catalogNumber: "",
  songwriterCredits: "",
  producerCredits: "",
  spotifyUrl: "",
  appleMusicUrl: "",
  youtubeUrl: "",
  otherStreamingLinks: [] as { platform: string; url: string }[],
  tracklist: [] as { number: number; title: string; duration?: string }[],
  translations: { id: { description: "", genre: "" } },
  featured: false,
  published: true,
});

export default function ReleasesManager({
  initialReleases,
  artists,
}: {
  initialReleases: AdminReleaseItem[];
  artists: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [releases, setReleases] = useState<AdminReleaseItem[]>(initialReleases);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_RELEASE(artists[0]?.id || ""));
  const [autoSlug, setAutoSlug] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openNew() {
    if (artists.length === 0) {
      setError("Create at least one Artist first before adding a Release.");
      return;
    }
    setEditingId(null);
    setForm(EMPTY_RELEASE(artists[0].id));
    setAutoSlug(true);
    setError(null);
    setShowForm(true);
  }

  function openEdit(r: AdminReleaseItem) {
    setEditingId(r.id);
    setForm({
      title: r.title,
      slug: r.slug,
      artistId: r.artistId,
      collaboratorIds: r.collaboratorIds,
      releaseType: r.releaseType,
      releaseDate: r.releaseDate.slice(0, 10),
      genre: r.genre,
      description: r.description,
      coverArtworkUrl: r.coverArtworkUrl,
      catalogNumber: r.catalogNumber,
      songwriterCredits: r.songwriterCredits,
      producerCredits: r.producerCredits,
      spotifyUrl: r.spotifyUrl,
      appleMusicUrl: r.appleMusicUrl,
      youtubeUrl: r.youtubeUrl,
      otherStreamingLinks: r.otherStreamingLinks || [],
      tracklist: r.tracklist || [],
      translations: {
        id: {
          description: r.translations?.id?.description || "",
          genre: r.translations?.id?.genre || "",
        },
      },
      featured: r.featured,
      published: r.published,
    });
    setAutoSlug(false);
    setError(null);
    setShowForm(true);
  }

  async function refreshList() {
    const res = await fetch("/api/admin/releases");
    if (res.ok) {
      const d = (await res.json()) as {
        releases: Array<{
          id: string;
          title: string;
          slug: string;
          artistId: string;
          artist: { name: string };
          collaborators: { artistId: string }[];
          releaseType: "SINGLE" | "EP" | "ALBUM";
          releaseDate: string;
          genre: string;
          description: string;
          coverArtworkUrl: string;
          catalogNumber: string;
          songwriterCredits: string;
          producerCredits: string;
          spotifyUrl: string;
          appleMusicUrl: string;
          youtubeUrl: string;
          otherStreamingLinks: unknown;
          tracklist: unknown;
          featured: boolean;
          published: boolean;
        }>;
      };
      setReleases(
        d.releases.map((r) => ({
          ...r,
          artistName: r.artist.name,
          collaboratorIds: r.collaborators.map((c) => c.artistId),
          otherStreamingLinks: Array.isArray(r.otherStreamingLinks)
            ? (r.otherStreamingLinks as { platform: string; url: string }[])
            : [],
          tracklist: Array.isArray(r.tracklist)
            ? (r.tracklist as { number: number; title: string; duration?: string }[])
            : [],
        }))
      );
    }
    router.refresh();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const endpoint = editingId
        ? `/api/admin/releases/${editingId}`
        : "/api/admin/releases";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Failed to save release");
      }

      setShowForm(false);
      await refreshList();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save release");
    } finally {
      setSaving(false);
    }
  }

  async function toggleFlag(
    release: AdminReleaseItem,
    field: "published" | "featured"
  ) {
    const res = await fetch(`/api/admin/releases/${release.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !release[field] }),
    });
    if (res.ok) {
      await refreshList();
    }
  }

  async function handleDelete(release: AdminReleaseItem) {
    if (
      !window.confirm(
        `Delete release "${release.title}"? This action cannot be undone.`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/admin/releases/${release.id}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Unable to delete release");
      return;
    }
    await refreshList();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="timecode text-xs uppercase text-accent">
            CMS // MUSIC CATALOG
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Music Releases
          </h1>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-ink"
        >
          <Plus className="h-4 w-4" />
          Add Release
        </button>
      </div>

      {artists.length === 0 && (
        <div className="border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          Add at least one{" "}
          <Link href="/admin/artists" className="font-semibold underline">
            Artist profile
          </Link>{" "}
          before creating a release.
        </div>
      )}

      {error && (
        <div className="rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 border border-border bg-background p-6"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-display text-lg font-bold">
              {editingId ? "Edit Release" : "New Release"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded p-1 text-secondary hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Release Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title,
                    slug: autoSlug ? slugify(title) : prev.slug,
                  }));
                }}
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => {
                  setAutoSlug(false);
                  setForm({ ...form, slug: slugify(e.target.value) });
                }}
                className="timecode mt-1 w-full rounded-sm border border-border px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Primary Artist *
              </label>
              <select
                required
                value={form.artistId}
                onChange={(e) => setForm({ ...form, artistId: e.target.value })}
                className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
              >
                {artists.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Release Format *
              </label>
              <select
                value={form.releaseType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    releaseType: e.target.value as "SINGLE" | "EP" | "ALBUM",
                  })
                }
                className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="SINGLE">Single</option>
                <option value="EP">EP</option>
                <option value="ALBUM">Album</option>
              </select>
            </div>

            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Release Date *
              </label>
              <input
                type="date"
                required
                value={form.releaseDate}
                onChange={(e) =>
                  setForm({ ...form, releaseDate: e.target.value })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Genre *
              </label>
              <input
                type="text"
                required
                value={form.genre}
                onChange={(e) => setForm({ ...form, genre: e.target.value })}
                placeholder="e.g. Indie Pop"
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Catalog Number (Optional)
              </label>
              <input
                type="text"
                value={form.catalogNumber}
                onChange={(e) =>
                  setForm({ ...form, catalogNumber: e.target.value })
                }
                placeholder="e.g. AF-001"
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            {artists.length > 1 && (
              <div>
                <label className="timecode block text-[11px] uppercase text-secondary">
                  Featured / Collaborating Artists
                </label>
                <div className="mt-1 flex max-h-24 flex-wrap gap-2 overflow-y-auto border border-border p-2">
                  {artists
                    .filter((a) => a.id !== form.artistId)
                    .map((a) => {
                      const checked = form.collaboratorIds.includes(a.id);
                      return (
                        <label
                          key={a.id}
                          className="flex cursor-pointer items-center gap-1.5 text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setForm((prev) => ({
                                ...prev,
                                collaboratorIds: e.target.checked
                                  ? [...prev.collaboratorIds, a.id]
                                  : prev.collaboratorIds.filter(
                                      (id) => id !== a.id
                                    ),
                              }));
                            }}
                          />
                          {a.name}
                        </label>
                      );
                    })}
                </div>
              </div>
            )}

            <div className="sm:col-span-2">
              <ImageUploadField
                label="Cover Artwork"
                purpose="cover"
                value={form.coverArtworkUrl}
                onChange={(url) =>
                  setForm({ ...form, coverArtworkUrl: url })
                }
              />
            </div>

            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                Description / Release Notes (EN)
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                Description / Release Notes (Indonesian / ID — Optional)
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
                placeholder="Catatan rilisan dalam Bahasa Indonesia"
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Songwriter Credits
              </label>
              <textarea
                rows={2}
                value={form.songwriterCredits}
                onChange={(e) =>
                  setForm({ ...form, songwriterCredits: e.target.value })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Producer Credits
              </label>
              <textarea
                rows={2}
                value={form.producerCredits}
                onChange={(e) =>
                  setForm({ ...form, producerCredits: e.target.value })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Spotify URL
              </label>
              <input
                type="url"
                value={form.spotifyUrl}
                onChange={(e) =>
                  setForm({ ...form, spotifyUrl: e.target.value })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Apple Music URL
              </label>
              <input
                type="url"
                value={form.appleMusicUrl}
                onChange={(e) =>
                  setForm({ ...form, appleMusicUrl: e.target.value })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                YouTube URL
              </label>
              <input
                type="url"
                value={form.youtubeUrl}
                onChange={(e) =>
                  setForm({ ...form, youtubeUrl: e.target.value })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Other Streaming Links */}
          <div className="space-y-2 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <span className="timecode text-[11px] uppercase text-secondary">
                Additional Streaming Links
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    otherStreamingLinks: [
                      ...form.otherStreamingLinks,
                      { platform: "", url: "" },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-sm border border-border px-2.5 py-1 text-xs"
              >
                <Plus className="h-3 w-3" />
                Add Platform
              </button>
            </div>
            {form.otherStreamingLinks.map((l, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Platform (e.g. Bandcamp)"
                  value={l.platform}
                  onChange={(e) => {
                    const next = [...form.otherStreamingLinks];
                    next[idx] = { ...next[idx], platform: e.target.value };
                    setForm({ ...form, otherStreamingLinks: next });
                  }}
                  className="w-40 rounded-sm border border-border px-2.5 py-1.5 text-xs"
                />
                <input
                  type="url"
                  placeholder="https://..."
                  value={l.url}
                  onChange={(e) => {
                    const next = [...form.otherStreamingLinks];
                    next[idx] = { ...next[idx], url: e.target.value };
                    setForm({ ...form, otherStreamingLinks: next });
                  }}
                  className="flex-1 rounded-sm border border-border px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      otherStreamingLinks: form.otherStreamingLinks.filter(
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

          {/* Tracklist */}
          <div className="space-y-2 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <span className="timecode text-[11px] uppercase text-secondary">
                Tracklist (Optional)
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    tracklist: [
                      ...form.tracklist,
                      {
                        number: form.tracklist.length + 1,
                        title: "",
                        duration: "",
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-sm border border-border px-2.5 py-1 text-xs"
              >
                <Plus className="h-3 w-3" />
                Add Track
              </button>
            </div>
            {form.tracklist.map((t, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  value={t.number}
                  onChange={(e) => {
                    const next = [...form.tracklist];
                    next[idx] = {
                      ...next[idx],
                      number: Number(e.target.value) || idx + 1,
                    };
                    setForm({ ...form, tracklist: next });
                  }}
                  className="w-16 rounded-sm border border-border px-2 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Track Title"
                  value={t.title}
                  onChange={(e) => {
                    const next = [...form.tracklist];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setForm({ ...form, tracklist: next });
                  }}
                  className="flex-1 rounded-sm border border-border px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="3:42"
                  value={t.duration || ""}
                  onChange={(e) => {
                    const next = [...form.tracklist];
                    next[idx] = { ...next[idx], duration: e.target.value };
                    setForm({ ...form, tracklist: next });
                  }}
                  className="w-24 rounded-sm border border-border px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      tracklist: form.tracklist.filter((_, i) => i !== idx),
                    })
                  }
                  className="rounded-sm border border-border p-1.5 text-secondary hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
            <div className="flex flex-wrap gap-6 text-xs font-semibold">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) =>
                    setForm({ ...form, published: e.target.checked })
                  }
                />
                Published on Public Site
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm({ ...form, featured: e.target.checked })
                  }
                />
                Featured Release
              </label>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-sm border border-border px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-2 text-xs font-semibold text-background"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {editingId ? "Update Release" : "Create Release"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Releases List */}
      <div className="border border-border bg-background">
        {releases.length > 0 ? (
          <div className="divide-y divide-border">
            {releases.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="h-12 w-12 shrink-0 overflow-hidden border border-border bg-muted">
                    {r.coverArtworkUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={r.coverArtworkUrl}
                        alt={r.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center timecode text-[10px] text-secondary">
                        COVER
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-bold text-foreground">
                      {r.title}
                    </p>
                    <p className="timecode mt-0.5 text-[10.5px] text-secondary">
                      {r.artistName} · {r.releaseType} · {r.genre} ·{" "}
                      {formatReleaseDate(r.releaseDate)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFlag(r, "published")}
                    className={`timecode rounded-sm border px-2.5 py-1 text-[10px] uppercase ${
                      r.published
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : "border-border bg-muted text-secondary"
                    }`}
                  >
                    {r.published ? "Published" : "Draft"}
                  </button>
                  <button
                    type="button"
                    title="Toggle featured"
                    onClick={() => toggleFlag(r, "featured")}
                    className={`rounded-sm border p-1.5 ${
                      r.featured
                        ? "border-accent bg-accent/15 text-foreground"
                        : "border-border text-secondary hover:text-foreground"
                    }`}
                  >
                    <Star className="h-3.5 w-3.5" />
                  </button>
                  {r.published && (
                    <Link
                      href={`/music/${r.slug}`}
                      target="_blank"
                      className="rounded-sm border border-border p-1.5 text-secondary hover:text-foreground"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(r)}
                    className="rounded-sm border border-border p-1.5 text-secondary hover:text-foreground"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(r)}
                    className="rounded-sm border border-border p-1.5 text-secondary hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center text-sm text-secondary">
            No releases created yet.
          </div>
        )}
      </div>
    </div>
  );
}
