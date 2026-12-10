"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { formatReleaseDate } from "@/lib/slug";

export interface SubmissionSummary {
  id: string;
  referenceCode: string;
  artistName: string;
  email: string;
  songTitle: string;
  releaseType: string;
  genre: string;
  country: string;
  status: string;
  createdAt: string;
  notesCount: number;
}

const STATUSES = [
  "ALL",
  "PENDING",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "RELEASED",
] as const;

const STATUS_BADGE: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-900 border-amber-300",
  UNDER_REVIEW: "bg-blue-100 text-blue-900 border-blue-300",
  APPROVED: "bg-emerald-100 text-emerald-900 border-emerald-300",
  REJECTED: "bg-red-100 text-red-900 border-red-300",
  RELEASED: "bg-primary text-accent border-primary",
};

export default function SubmissionsListClient({
  initialSubmissions,
  initialStatus = "ALL",
}: {
  initialSubmissions: SubmissionSummary[];
  initialStatus?: string;
}) {
  const [statusFilter, setStatusFilter] = useState(
    STATUSES.includes(initialStatus as (typeof STATUSES)[number])
      ? initialStatus
      : "ALL"
  );
  const [query, setQuery] = useState("");

  const filtered = initialSubmissions.filter((s) => {
    if (statusFilter !== "ALL" && s.status !== statusFilter) return false;
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      s.referenceCode.toLowerCase().includes(q) ||
      s.artistName.toLowerCase().includes(q) ||
      s.songTitle.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.genre.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="timecode text-xs uppercase text-accent">
            A&amp;R // PRIVATE SUBMISSIONS QUEUE
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Music Submissions
          </h1>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-secondary" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reference, artist, title..."
            className="focus-ring w-full rounded-sm border border-border bg-background py-2 pl-8 pr-3 text-xs"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`timecode rounded-sm px-3 py-1.5 text-[11px] uppercase transition ${
              statusFilter === st
                ? "bg-primary text-background"
                : "border border-border bg-background text-secondary hover:border-foreground hover:text-foreground"
            }`}
          >
            {st.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="border border-border bg-background">
        {filtered.length > 0 ? (
          <div className="divide-y divide-border">
            {filtered.map((sub) => (
              <Link
                key={sub.id}
                href={`/admin/submissions/${sub.id}`}
                className="flex flex-wrap items-center justify-between gap-4 p-4 transition hover:bg-muted/50 sm:px-6"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="timecode text-[11px] font-semibold text-foreground">
                      {sub.referenceCode}
                    </span>
                    <span className="text-secondary">·</span>
                    <span className="font-display text-base font-bold text-foreground">
                      {sub.songTitle}
                    </span>
                    <span className="text-sm text-secondary">
                      by {sub.artistName}
                    </span>
                  </div>
                  <p className="timecode mt-1 text-[10.5px] text-secondary">
                    {sub.releaseType} · {sub.genre} · {sub.country} ·{" "}
                    {sub.email} · {formatReleaseDate(sub.createdAt)}
                    {sub.notesCount > 0 ? ` · ${sub.notesCount} note(s)` : ""}
                  </p>
                </div>

                <span
                  className={`timecode rounded-sm border px-2.5 py-1 text-[10px] uppercase ${
                    STATUS_BADGE[sub.status] || "border-border text-foreground"
                  }`}
                >
                  {sub.status.replace("_", " ")}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center text-sm text-secondary">
            No music submissions match the current filter.
          </div>
        )}
      </div>
    </div>
  );
}
