"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, X } from "lucide-react";

export default function MusicFilters({
  genres,
  years,
  artists,
}: {
  genres: string[];
  years: string[];
  artists: { name: string; slug: string }[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentType = searchParams.get("type") || "";
  const currentGenre = searchParams.get("genre") || "";
  const currentArtist = searchParams.get("artist") || "";
  const currentYear = searchParams.get("year") || "";
  const currentQuery = searchParams.get("q") || "";

  const [queryInput, setQueryInput] = useState(currentQuery);

  function updateParams(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (val) params.set(key, val);
      else params.delete(key);
    }
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/music?${qs}` : "/music", { scroll: false });
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParams({ q: queryInput.trim() });
  }

  const hasFilters = Boolean(
    currentType || currentGenre || currentArtist || currentYear || currentQuery
  );

  const types = [
    { value: "", label: "All Formats" },
    { value: "SINGLE", label: "Single" },
    { value: "EP", label: "EP" },
    { value: "ALBUM", label: "Album" },
  ];

  return (
    <div className="border-b border-border bg-muted/50 py-6">
      <div className="mx-auto max-w-6xl space-y-4 px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Release format filter">
            {types.map((t) => {
              const active = currentType === t.value;
              return (
                <button
                  key={t.value || "all"}
                  type="button"
                  onClick={() => updateParams({ type: t.value })}
                  className={`focus-ring rounded-sm px-3.5 py-1.5 text-[12.5px] font-medium transition ${
                    active
                      ? "bg-primary text-background"
                      : "border border-border bg-background text-foreground/75 hover:border-foreground/40 hover:text-foreground"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex w-full items-center gap-2 sm:w-auto sm:min-w-[280px]"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-secondary" />
              <input
                type="search"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Search title, artist, genre..."
                className="focus-ring w-full rounded-sm border border-border bg-background py-1.5 pl-8 pr-3 text-[13px] text-foreground placeholder:text-secondary/70"
              />
            </div>
            <button
              type="submit"
              className="focus-ring rounded-sm border border-border bg-background px-3 py-1.5 text-[12.5px] font-medium text-foreground transition hover:border-foreground"
            >
              Search
            </button>
          </form>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by genre"
            value={currentGenre}
            onChange={(e) => updateParams({ genre: e.target.value })}
            className="focus-ring rounded-sm border border-border bg-background px-3 py-1.5 text-[12.5px] text-foreground"
          >
            <option value="">All Genres</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by artist"
            value={currentArtist}
            onChange={(e) => updateParams({ artist: e.target.value })}
            className="focus-ring rounded-sm border border-border bg-background px-3 py-1.5 text-[12.5px] text-foreground"
          >
            <option value="">All Artists</option>
            {artists.map((a) => (
              <option key={a.slug} value={a.slug}>
                {a.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by release year"
            value={currentYear}
            onChange={(e) => updateParams({ year: e.target.value })}
            className="focus-ring rounded-sm border border-border bg-background px-3 py-1.5 text-[12.5px] text-foreground"
          >
            <option value="">All Years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQueryInput("");
                startTransition(() => router.push("/music", { scroll: false }));
              }}
              className="focus-ring inline-flex items-center gap-1 rounded-sm px-2.5 py-1.5 text-[12px] font-medium text-secondary transition hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}

          {isPending && (
            <span className="timecode text-[11px] uppercase text-secondary">
              Updating...
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
