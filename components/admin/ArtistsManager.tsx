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
import { slugify } from "@/lib/slug";

export interface AdminArtistItem {
  id: string;
  name: string;
  slug: string;
  biography: string;
  photoUrl: string;
  genre: string;
  country: string;
  spotifyUrl: string;
  appleMusicUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  otherLinks: { label: string; url: string }[];
  translations?: {
    id?: {
      biography?: string;
      genre?: string;
      country?: string;
    };
  };
  featured: boolean;
  published: boolean;
  sortOrder: number;
  releaseCount: number;
}

const EMPTY_ARTIST = (): Omit<AdminArtistItem, "id" | "releaseCount"> => ({
  name: "",
  slug: "",
  biography: "",
  photoUrl: "",
  genre: "",
  country: "",
  spotifyUrl: "",
  appleMusicUrl: "",
  youtubeUrl: "",
  instagramUrl: "",
  tiktokUrl: "",
  otherLinks: [],
  translations: { id: { biography: "", genre: "", country: "" } },
  featured: false,
  published: true,
  sortOrder: 0,
});

export default function ArtistsManager({
  initialArtists,
}: {
  initialArtists: AdminArtistItem[];
}) {
  const router = useRouter();
  const [artists, setArtists] = useState<AdminArtistItem[]>(initialArtists);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_ARTIST());
  const [autoSlug, setAutoSlug] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_ARTIST());
    setAutoSlug(true);
    setError(null);
    setShowForm(true);
  }

  function openEdit(a: AdminArtistItem) {
    setEditingId(a.id);
    setForm({
      name: a.name,
      slug: a.slug,
      biography: a.biography,
      photoUrl: a.photoUrl,
      genre: a.genre,
      country: a.country,
      spotifyUrl: a.spotifyUrl,
      appleMusicUrl: a.appleMusicUrl,
      youtubeUrl: a.youtubeUrl,
      instagramUrl: a.instagramUrl,
      tiktokUrl: a.tiktokUrl,
      otherLinks: a.otherLinks || [],
      translations: {
        id: {
          biography: a.translations?.id?.biography || "",
          genre: a.translations?.id?.genre || "",
          country: a.translations?.id?.country || "",
        },
      },
      featured: a.featured,
      published: a.published,
      sortOrder: a.sortOrder,
    });
    setAutoSlug(false);
    setError(null);
    setShowForm(true);
  }

  async function refreshList() {
    const res = await fetch("/api/admin/artists");
    if (res.ok) {
      const d = (await res.json()) as {
        artists: Array<
          Omit<AdminArtistItem, "releaseCount" | "otherLinks"> & {
            otherLinks: unknown;
            _count?: { releases: number };
          }
        >;
      };
      setArtists(
        d.artists.map((a) => ({
          ...a,
          otherLinks: Array.isArray(a.otherLinks)
            ? (a.otherLinks as { label: string; url: string }[])
            : [],
          releaseCount: a._count?.releases ?? 0,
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
        ? `/api/admin/artists/${editingId}`
        : "/api/admin/artists";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Failed to save artist");
      }

      setShowForm(false);
      await refreshList();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save artist");
    } finally {
      setSaving(false);
    }
  }

  async function toggleFlag(
    artist: AdminArtistItem,
    field: "published" | "featured"
  ) {
    const res = await fetch(`/api/admin/artists/${artist.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !artist[field] }),
    });
    if (res.ok) {
      await refreshList();
    }
  }

  async function handleDelete(artist: AdminArtistItem) {
    if (
      !window.confirm(
        `Delete artist "${artist.name}"? This action cannot be undone.`
      )
    ) {
      return;
    }
    setError(null);
    const res = await fetch(`/api/admin/artists/${artist.id}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Unable to delete artist");
      return;
    }
    await refreshList();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="timecode text-xs uppercase text-accent">
            CMS // LABEL ROSTER
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Artists
          </h1>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-ink"
        >
          <Plus className="h-4 w-4" />
          Add Artist
        </button>
      </div>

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
              {editingId ? "Edit Artist" : "New Artist"}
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
                Artist Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name,
                    slug: autoSlug ? slugify(name) : prev.slug,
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
                Genre
              </label>
              <input
                type="text"
                value={form.genre}
                onChange={(e) => setForm({ ...form, genre: e.target.value })}
                placeholder="e.g. Alternative R&B"
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Country
              </label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                placeholder="e.g. Indonesia"
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <ImageUploadField
                label="Artist Photo"
                purpose="artist"
                value={form.photoUrl}
                onChange={(url) => setForm({ ...form, photoUrl: url })}
                previewClass="h-16 w-14 object-cover"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                Biography (EN)
              </label>
              <textarea
                rows={4}
                value={form.biography}
                onChange={(e) =>
                  setForm({ ...form, biography: e.target.value })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                Biography (Indonesian / ID — Optional)
              </label>
              <textarea
                rows={3}
                value={form.translations?.id?.biography || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    translations: {
                      ...form.translations,
                      id: {
                        ...form.translations?.id,
                        biography: e.target.value,
                      },
                    },
                  })
                }
                placeholder="Terjemahan biografi artis dalam Bahasa Indonesia"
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

            <div>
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
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                TikTok URL
              </label>
              <input
                type="url"
                value={form.tiktokUrl}
                onChange={(e) =>
                  setForm({ ...form, tiktokUrl: e.target.value })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Sort Order
              </label>
              <input
                type="number"
                min={0}
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: Number(e.target.value) || 0 })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <span className="timecode text-[11px] uppercase text-secondary">
                Other Social / Streaming Links
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    otherLinks: [...form.otherLinks, { label: "", url: "" }],
                  })
                }
                className="inline-flex items-center gap-1 rounded-sm border border-border px-2.5 py-1 text-xs"
              >
                <Plus className="h-3 w-3" />
                Add Link
              </button>
            </div>
            {form.otherLinks.map((l, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Label"
                  value={l.label}
                  onChange={(e) => {
                    const next = [...form.otherLinks];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setForm({ ...form, otherLinks: next });
                  }}
                  className="w-36 rounded-sm border border-border px-2.5 py-1.5 text-xs"
                />
                <input
                  type="url"
                  placeholder="https://..."
                  value={l.url}
                  onChange={(e) => {
                    const next = [...form.otherLinks];
                    next[idx] = { ...next[idx], url: e.target.value };
                    setForm({ ...form, otherLinks: next });
                  }}
                  className="flex-1 rounded-sm border border-border px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      otherLinks: form.otherLinks.filter((_, i) => i !== idx),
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
                Featured Artist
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
                {editingId ? "Update Artist" : "Create Artist"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Artists Table */}
      <div className="border border-border bg-background">
        {artists.length > 0 ? (
          <div className="divide-y divide-border">
            {artists.map((artist) => (
              <div
                key={artist.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="h-12 w-12 shrink-0 overflow-hidden border border-border bg-muted">
                    {artist.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={artist.photoUrl}
                        alt={artist.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center timecode text-[10px] text-secondary">
                        NO IMG
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-display text-base font-bold text-foreground">
                        {artist.name}
                      </p>
                      {artist.featured && (
                        <span className="timecode rounded-sm bg-accent/20 px-1.5 py-0.5 text-[9.5px] uppercase text-foreground">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="timecode mt-0.5 text-[10.5px] text-secondary">
                      /{artist.slug}
                      {artist.genre ? ` · ${artist.genre}` : ""}
                      {artist.country ? ` · ${artist.country}` : ""} ·{" "}
                      {artist.releaseCount} release(s)
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFlag(artist, "published")}
                    className={`timecode rounded-sm border px-2.5 py-1 text-[10px] uppercase ${
                      artist.published
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : "border-border bg-muted text-secondary"
                    }`}
                  >
                    {artist.published ? "Published" : "Draft"}
                  </button>
                  <button
                    type="button"
                    title="Toggle featured"
                    onClick={() => toggleFlag(artist, "featured")}
                    className={`rounded-sm border p-1.5 ${
                      artist.featured
                        ? "border-accent bg-accent/15 text-foreground"
                        : "border-border text-secondary hover:text-foreground"
                    }`}
                  >
                    <Star className="h-3.5 w-3.5" />
                  </button>
                  {artist.published && (
                    <Link
                      href={`/artists/${artist.slug}`}
                      target="_blank"
                      title="View public profile"
                      className="rounded-sm border border-border p-1.5 text-secondary hover:text-foreground"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(artist)}
                    className="rounded-sm border border-border p-1.5 text-secondary hover:text-foreground"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(artist)}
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
            No artists added yet. Click <strong>Add Artist</strong> to create
            your first artist profile.
          </div>
        )}
      </div>
    </div>
  );
}
