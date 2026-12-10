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
import { getRequestLocale } from "@/lib/locale";
import { getMessages } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const page = await getMusicPageData(locale);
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
  const locale = await getRequestLocale();
  const t = getMessages(locale);

  const [settings, page, filterOptions, releases] = await Promise.all([
    getWebsiteSettings(locale),
    getMusicPageData(locale),
    getPublishedReleaseFilterOptions(),
    getPublishedReleases({
      type: sp.type,
      genre: sp.genre,
      artistSlug: sp.artist,
      year: sp.year,
      query: sp.q,
      locale,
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
              {page.sections.ctaLabel}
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
          locale={locale}
        />
      </Suspense>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
        {releases.length > 0 ? (
          <>
            <div className="mb-8 flex items-center justify-between border-b border-border pb-3">
              <p className="timecode text-[11px] uppercase text-secondary">
                {t.music.showingPrefix} {releases.length}{" "}
                {releases.length === 1
                  ? t.music.releaseSingular
                  : t.music.releasePlural}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {releases.map((release) => (
                <ReleaseCard
                  key={release.id}
                  release={release}
                  logoUrl={logoUrl}
                  locale={locale}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="border border-border bg-muted/40 p-10 text-center sm:p-14">
            <p className="timecode text-xs uppercase text-accent">
              {hasFilters ? t.music.noMatching : t.music.catalogTag}
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold text-foreground">
              {hasFilters
                ? t.music.noMatchingHeading
                : page.sections.emptyTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-[14.5px] leading-relaxed text-secondary">
              {hasFilters
                ? t.music.noMatchingBody
                : page.sections.emptyDescription}
            </p>
            <div className="mt-7 flex justify-center gap-3">
              {hasFilters ? (
                <Link
                  href="/music"
                  className="focus-ring rounded-sm border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-foreground"
                >
                  {t.music.clearAllFilters}
                </Link>
              ) : (
                <Link
                  href="/submit"
                  className="focus-ring rounded-sm bg-primary px-6 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-ink"
                >
                  {page.sections.ctaLabel}
                </Link>
              )}
            </div>
          </div>
        )}
      </section>
    </PublicShell>
  );
}
