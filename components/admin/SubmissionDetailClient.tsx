"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Download, FileText, Loader2 } from "lucide-react";
import { formatBytes, formatReleaseDate } from "@/lib/slug";

export interface SubmissionDetailDTO {
  id: string;
  referenceCode: string;
  artistName: string;
  legalName: string;
  email: string;
  country: string;
  phone: string;
  socialLinks: string;
  songTitle: string;
  releaseType: string;
  genre: string;
  language: string;
  preferredReleaseDate: string | null;
  songwriterInfo: string;
  producerInfo: string;
  copyrightOwnership: string;
  previouslyReleased: boolean;
  existingStreamingLinks: string;
  audioFileName: string;
  audioFileSize: number;
  audioMimeType: string;
  artworkFileName: string;
  artworkFileSize: number;
  documentFileName: string | null;
  documentFileSize: number | null;
  status: string;
  createdAt: string;
  notes: {
    id: string;
    authorName: string;
    content: string;
    createdAt: string;
  }[];
  history: {
    id: string;
    fromStatus: string | null;
    toStatus: string;
    changedByName: string;
    comment: string;
    createdAt: string;
  }[];
}

const STATUSES = [
  "PENDING",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "RELEASED",
] as const;

export default function SubmissionDetailClient({
  initialSubmission,
}: {
  initialSubmission: SubmissionDetailDTO;
}) {
  const router = useRouter();
  const [sub, setSub] = useState<SubmissionDetailDTO>(initialSubmission);
  const [nextStatus, setNextStatus] = useState(initialSubmission.status);
  const [statusComment, setStatusComment] = useState("");
  const [newNote, setNewNote] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStatusUpdate(e: React.FormEvent) {
    e.preventDefault();
    setSavingStatus(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/submissions/${sub.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, comment: statusComment }),
      });
      const data = (await res.json()) as {
        submission?: SubmissionDetailDTO;
        error?: string;
      };
      if (!res.ok || !data.submission) {
        throw new Error(data.error || "Unable to update status");
      }
      setSub(data.submission);
      setStatusComment("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setSavingStatus(false);
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!newNote.trim()) return;
    setSavingNote(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/submissions/${sub.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: newNote }),
      });
      const data = (await res.json()) as {
        submission?: SubmissionDetailDTO;
        error?: string;
      };
      if (!res.ok || !data.submission) {
        throw new Error(data.error || "Unable to add note");
      }
      setSub(data.submission);
      setNewNote("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add note");
    } finally {
      setSavingNote(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <Link
            href="/admin/submissions"
            className="timecode inline-flex items-center gap-1.5 text-xs uppercase text-secondary hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Submissions
          </Link>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground">
            {sub.songTitle}{" "}
            <span className="font-normal text-secondary">
              — {sub.artistName}
            </span>
          </h1>
          <p className="timecode mt-1 text-xs text-secondary">
            {sub.referenceCode} · Submitted {formatReleaseDate(sub.createdAt)}
          </p>
        </div>
        <span className="timecode rounded-sm bg-primary px-3 py-1.5 text-xs uppercase text-accent">
          {sub.status.replace("_", " ")}
        </span>
      </div>

      {error && (
        <div className="rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* PRIVATE MEDIA CONSOLE */}
      <section className="grid grid-cols-1 gap-6 border border-border bg-background p-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="timecode mb-2 text-[11px] uppercase text-secondary">
            Private Cover Artwork
          </p>
          <div className="aspect-square overflow-hidden border border-border bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/admin/submissions/${sub.id}/file/artwork`}
              alt={`${sub.songTitle} submitted artwork`}
              className="h-full w-full object-cover"
            />
          </div>
          <a
            href={`/api/admin/submissions/${sub.id}/file/artwork?download=1`}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-sm border border-border px-3 py-2 text-xs font-semibold text-foreground transition hover:border-foreground"
          >
            <Download className="h-3.5 w-3.5" />
            Download Artwork ({formatBytes(sub.artworkFileSize)})
          </a>
        </div>

        <div className="flex flex-col justify-between space-y-6 lg:col-span-8">
          <div>
            <p className="timecode text-[11px] uppercase text-accent">
              Private Audio Master Review Player
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {sub.audioFileName}{" "}
              <span className="timecode text-xs font-normal text-secondary">
                ({formatBytes(sub.audioFileSize)})
              </span>
            </p>
            <audio
              controls
              preload="metadata"
              src={`/api/admin/submissions/${sub.id}/file/audio`}
              className="mt-3 w-full"
            />
          </div>

          <div className="flex flex-wrap gap-3 border-t border-border pt-4">
            <a
              href={`/api/admin/submissions/${sub.id}/file/audio?download=1`}
              className="inline-flex items-center gap-2 rounded-sm bg-primary px-4 py-2 text-xs font-semibold text-background transition hover:bg-primary-ink"
            >
              <Download className="h-3.5 w-3.5" />
              Download Original Audio Master
            </a>

            {sub.documentFileName && (
              <a
                href={`/api/admin/submissions/${sub.id}/file/document?download=1`}
                className="inline-flex items-center gap-2 rounded-sm border border-border px-4 py-2 text-xs font-semibold text-foreground transition hover:border-foreground"
              >
                <FileText className="h-3.5 w-3.5" />
                Download {sub.documentFileName} (
                {formatBytes(sub.documentFileSize || 0)})
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* METADATA & CREDITS */}
        <div className="space-y-6 lg:col-span-7">
          <div className="border border-border bg-background p-6">
            <h2 className="font-display text-lg font-bold">
              Artist &amp; Release Details
            </h2>
            <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="timecode text-[10px] uppercase text-secondary">
                  Artist Name
                </dt>
                <dd className="mt-0.5 font-medium">{sub.artistName}</dd>
              </div>
              <div>
                <dt className="timecode text-[10px] uppercase text-secondary">
                  Legal Name
                </dt>
                <dd className="mt-0.5">{sub.legalName || "—"}</dd>
              </div>
              <div>
                <dt className="timecode text-[10px] uppercase text-secondary">
                  Email
                </dt>
                <dd className="mt-0.5">{sub.email}</dd>
              </div>
              <div>
                <dt className="timecode text-[10px] uppercase text-secondary">
                  Phone
                </dt>
                <dd className="mt-0.5">{sub.phone || "—"}</dd>
              </div>
              <div>
                <dt className="timecode text-[10px] uppercase text-secondary">
                  Country
                </dt>
                <dd className="mt-0.5">{sub.country}</dd>
              </div>
              <div>
                <dt className="timecode text-[10px] uppercase text-secondary">
                  Format / Genre / Language
                </dt>
                <dd className="mt-0.5">
                  {sub.releaseType} · {sub.genre} · {sub.language}
                </dd>
              </div>
              <div>
                <dt className="timecode text-[10px] uppercase text-secondary">
                  Preferred Release Date
                </dt>
                <dd className="mt-0.5">
                  {sub.preferredReleaseDate
                    ? formatReleaseDate(sub.preferredReleaseDate)
                    : "Flexible"}
                </dd>
              </div>
              <div>
                <dt className="timecode text-[10px] uppercase text-secondary">
                  Previously Released?
                </dt>
                <dd className="mt-0.5">
                  {sub.previouslyReleased ? "Yes" : "No"}
                </dd>
              </div>
            </dl>

            <div className="mt-6 space-y-4 border-t border-border pt-5 text-sm">
              <div>
                <p className="timecode text-[10px] uppercase text-secondary">
                  Social Links
                </p>
                <p className="mt-1 whitespace-pre-line">
                  {sub.socialLinks || "—"}
                </p>
              </div>
              <div>
                <p className="timecode text-[10px] uppercase text-secondary">
                  Songwriter Information
                </p>
                <p className="mt-1 whitespace-pre-line">
                  {sub.songwriterInfo}
                </p>
              </div>
              <div>
                <p className="timecode text-[10px] uppercase text-secondary">
                  Producer Information
                </p>
                <p className="mt-1 whitespace-pre-line">{sub.producerInfo}</p>
              </div>
              <div>
                <p className="timecode text-[10px] uppercase text-secondary">
                  Copyright Ownership
                </p>
                <p className="mt-1 whitespace-pre-line">
                  {sub.copyrightOwnership}
                </p>
              </div>
              {sub.existingStreamingLinks && (
                <div>
                  <p className="timecode text-[10px] uppercase text-secondary">
                    Existing Streaming Links
                  </p>
                  <p className="mt-1 whitespace-pre-line">
                    {sub.existingStreamingLinks}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* STATUS HISTORY */}
          <div className="border border-border bg-background p-6">
            <h2 className="font-display text-lg font-bold">
              Submission History
            </h2>
            <div className="mt-4 space-y-3">
              {sub.history.map((h) => (
                <div
                  key={h.id}
                  className="border-l-2 border-accent pl-3 text-xs"
                >
                  <p className="font-semibold text-foreground">
                    {h.fromStatus
                      ? `${h.fromStatus.replace("_", " ")} → ${h.toStatus.replace("_", " ")}`
                      : h.toStatus.replace("_", " ")}
                  </p>
                  <p className="timecode text-[10px] text-secondary">
                    {h.changedByName} · {formatReleaseDate(h.createdAt)}
                  </p>
                  {h.comment && (
                    <p className="mt-1 text-secondary">{h.comment}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* STATUS WORKFLOW & INTERNAL NOTES */}
        <div className="space-y-6 lg:col-span-5">
          <form
            onSubmit={handleStatusUpdate}
            className="space-y-4 border border-border bg-background p-6"
          >
            <h2 className="font-display text-lg font-bold">Review Status</h2>
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Status
              </label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                className="mt-1.5 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Status Change Comment (Optional)
              </label>
              <input
                type="text"
                value={statusComment}
                onChange={(e) => setStatusComment(e.target.value)}
                placeholder="Reason or context for history log"
                className="mt-1.5 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={savingStatus || nextStatus === sub.status}
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-primary px-4 py-2.5 text-xs font-semibold text-background transition hover:bg-primary-ink disabled:opacity-50"
            >
              {savingStatus && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Update Status
            </button>
          </form>

          <div className="border border-border bg-background p-6">
            <h2 className="font-display text-lg font-bold">
              Internal Notes (Private)
            </h2>
            <p className="mt-1 text-xs text-secondary">
              Notes are strictly internal to label staff and never visible
              publicly.
            </p>

            <form onSubmit={handleAddNote} className="mt-4 space-y-3">
              <textarea
                rows={3}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add A&R listening notes, mixing feedback, rights observations..."
                className="w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={savingNote || !newNote.trim()}
                className="inline-flex items-center gap-2 rounded-sm border border-border px-4 py-2 text-xs font-semibold text-foreground transition hover:border-foreground disabled:opacity-50"
              >
                {savingNote && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Internal Note
              </button>
            </form>

            <div className="mt-6 space-y-3 border-t border-border pt-4">
              {sub.notes.length > 0 ? (
                sub.notes.map((n) => (
                  <div
                    key={n.id}
                    className="border border-border bg-muted/40 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between text-[10.5px] text-secondary">
                      <span className="font-semibold text-foreground">
                        {n.authorName}
                      </span>
                      <span className="timecode">
                        {formatReleaseDate(n.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-foreground">
                      {n.content}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-secondary">No internal notes yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
