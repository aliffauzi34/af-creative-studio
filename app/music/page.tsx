import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import PublicShell from "@/components/PublicShell";
import ReleaseCard from "@/components/ReleaseCard";
import MusicFilters from "@/components/MusicFilters";
import {
  getMusicPageData,
  getPublishedReleaseFilterOptions,
  getPublishedReleases,
  getWebsiteSettings,
} from "@/lib/site-data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getMusicPageData();
  return {
    title: page.metaTitle || "Music Catalog",
    description: page.metaDescription,
    alternates: { canonical: "/music" },
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      url: "/music",
    },
  };
}

export default async function MusicCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    genre?: string;
    artist?: string;
    year?: string;
    q?: string;
  }>;
}) {
  const sp = await searchParams;
  const [settings, page, filterOptions, releases] = await Promise.all([
    getWebsiteSettings(),
    getMusicPageData(),
    getPublishedReleaseFilterOptions(),
    getPublishedReleases({
      type: sp.type,
      genre: sp.genre,
      artistSlug: sp.artist,
      year: sp.year,
      query: sp.q,
    }),
  ]);

  const logoUrl = settings.darkLogoUrl || settings.primaryLogoUrl || "/logo.png";
  const hasFilters = Boolean(sp.type || sp.genre || sp.artist || sp.year || sp.q);

  return (
    <PublicShell>
      <section className="border-b border-border bg-background py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="timecode text-xs font-medium text-accent">
            {page.sections.label}
          </p>
          <div className="mt-4 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                {page.sections.heading}
              </h1>
              <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-secondary">
                {page.sections.description}
              </p>
            </div>
            <Link
              href={page.sections.ctaHref || "/submit"}
              className="focus-ring inline-flex shrink-0 items-center gap-2 rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-ink"
            >
              {page.sections.ctaLabel || "Submit Your Music"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <Suspense fallback={null}>
        <MusicFilters
          genres={filterOptions.genres}
          years={filterOptions.years}
          artists={filterOptions.artists}
        />
      </Suspense>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
        {releases.length > 0 ? (
          <>
            <div className="mb-8 flex items-center justify-between border-b border-border pb-3">
              <p className="timecode text-[11px] uppercase text-secondary">
                Showing {releases.length} release{releases.length === 1 ? "" : "s"}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {releases.map((release) => (
                <ReleaseCard
                  key={release.id}
                  release={release}
                  logoUrl={logoUrl}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="border border-border bg-muted/40 p-10 text-center sm:p-14">
            <p className="timecode text-xs uppercase text-accent">
              {hasFilters ? "NO MATCHING RELEASES" : "CATALOG"}
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold text-foreground">
              {hasFilters
                ? "No releases matched your current filters."
                : page.sections.emptyTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-[14.5px] leading-relaxed text-secondary">
              {hasFilters
                ? "Try clearing one or more filters or searching with different keywords."
                : page.sections.emptyDescription}
            </p>
            <div className="mt-7 flex justify-center gap-3">
              {hasFilters ? (
                <Link
                  href="/music"
                  className="focus-ring rounded-sm border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-foreground"
                >
                  Clear All Filters
                </Link>
              ) : (
                <Link
                  href="/submit"
                  className="focus-ring rounded-sm bg-primary px-6 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-ink"
                >
                  Submit Your Music
                </Link>
              )}
            </div>
          </div>
        )}
      </section>
    </PublicShell>
  );
}
