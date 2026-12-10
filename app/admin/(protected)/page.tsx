import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { isCloudStorageConfigured } from "@/lib/storage";
import { isEmailConfigured } from "@/lib/email";
import { formatReleaseDate } from "@/lib/slug";

export const dynamic = "force-dynamic";

const STATUS_BADGE: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-900 border-amber-300",
  UNDER_REVIEW: "bg-blue-100 text-blue-900 border-blue-300",
  APPROVED: "bg-emerald-100 text-emerald-900 border-emerald-300",
  REJECTED: "bg-red-100 text-red-900 border-red-300",
  RELEASED: "bg-primary text-accent border-primary",
};

export default async function AdminDashboardPage() {
  const [
    totalReleases,
    publishedReleases,
    totalArtists,
    pendingSubmissions,
    approvedSubmissions,
    unreadMessages,
    recentSubmissions,
  ] = await Promise.all([
    prisma.release.count(),
    prisma.release.count({ where: { published: true } }),
    prisma.artist.count(),
    prisma.musicSubmission.count({ where: { status: "PENDING" } }),
    prisma.musicSubmission.count({ where: { status: "APPROVED" } }),
    prisma.contactMessage.count({ where: { isRead: false, isArchived: false } }),
    prisma.musicSubmission.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        referenceCode: true,
        artistName: true,
        songTitle: true,
        releaseType: true,
        genre: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  const metrics = [
    { label: "Total Releases", value: totalReleases, href: "/admin/releases" },
    {
      label: "Published Releases",
      value: publishedReleases,
      href: "/admin/releases",
    },
    { label: "Total Artists", value: totalArtists, href: "/admin/artists" },
    {
      label: "Pending Submissions",
      value: pendingSubmissions,
      href: "/admin/submissions?status=PENDING",
    },
    {
      label: "Approved Submissions",
      value: approvedSubmissions,
      href: "/admin/submissions?status=APPROVED",
    },
    {
      label: "Unread Messages",
      value: unreadMessages,
      href: "/admin/messages",
    },
  ];

  const cloudReady = isCloudStorageConfigured();
  const emailReady = isEmailConfigured();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="timecode text-xs uppercase text-accent">
            OVERVIEW // LIVE DATABASE METRICS
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Label Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/releases"
            className="rounded-sm bg-primary px-4 py-2 text-xs font-semibold text-background transition hover:bg-primary-ink"
          >
            Manage Releases
          </Link>
          <Link
            href="/admin/artists"
            className="rounded-sm border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition hover:border-foreground"
          >
            Manage Artists
          </Link>
        </div>
      </div>

      {/* Real DB Metrics */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {metrics.map((m) => (
          <Link
            key={m.label}
            href={m.href}
            className="border border-border bg-background p-5 transition hover:border-foreground"
          >
            <p className="timecode text-[10px] uppercase text-secondary">
              {m.label}
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-foreground">
              {m.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Recent Submissions */}
        <div className="border border-border bg-background lg:col-span-8">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <h2 className="font-display text-lg font-bold text-foreground">
              Recent Music Submissions
            </h2>
            <Link
              href="/admin/submissions"
              className="timecode text-[11px] uppercase text-secondary hover:text-foreground"
            >
              View All →
            </Link>
          </div>

          {recentSubmissions.length > 0 ? (
            <div className="divide-y divide-border">
              {recentSubmissions.map((sub) => (
                <Link
                  key={sub.id}
                  href={`/admin/submissions/${sub.id}`}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 transition hover:bg-muted/50"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {sub.songTitle}{" "}
                      <span className="text-secondary">— {sub.artistName}</span>
                    </p>
                    <p className="timecode mt-1 text-[10.5px] text-secondary">
                      {sub.referenceCode} · {sub.releaseType} · {sub.genre} ·{" "}
                      {formatReleaseDate(sub.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`timecode rounded-sm border px-2.5 py-0.5 text-[10px] uppercase ${
                      STATUS_BADGE[sub.status] || "border-border text-foreground"
                    }`}
                  >
                    {sub.status.replace("_", " ")}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-8 text-sm text-secondary">
              No music submissions have been received yet.
            </div>
          )}
        </div>

        {/* System Status & Quick Actions */}
        <div className="space-y-6 lg:col-span-4">
          <div className="border border-border bg-background p-6">
            <h2 className="font-display text-base font-bold text-foreground">
              Environment Readiness
            </h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <dt className="text-secondary">PostgreSQL Database</dt>
                <dd className="timecode font-medium text-emerald-700">
                  CONNECTED
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <dt className="text-secondary">Cloudinary Storage</dt>
                <dd
                  className={`timecode font-medium ${
                    cloudReady ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {cloudReady ? "CONFIGURED" : "DEV FALLBACK"}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-secondary">Email Alerts (SMTP)</dt>
                <dd
                  className={`timecode font-medium ${
                    emailReady ? "text-emerald-700" : "text-secondary"
                  }`}
                >
                  {emailReady ? "CONFIGURED" : "OPTIONAL / OFF"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="border border-border bg-background p-6">
            <h2 className="font-display text-base font-bold text-foreground">
              CMS Shortcuts
            </h2>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link
                  href="/admin/settings"
                  className="block rounded-sm border border-border px-3 py-2 font-medium text-foreground hover:border-foreground"
                >
                  Replace Logos, Favicon &amp; Brand Colors →
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/homepage"
                  className="block rounded-sm border border-border px-3 py-2 font-medium text-foreground hover:border-foreground"
                >
                  Edit Homepage Hero &amp; Sections →
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/pages"
                  className="block rounded-sm border border-border px-3 py-2 font-medium text-foreground hover:border-foreground"
                >
                  Edit About, Distribution &amp; Contact Pages →
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
