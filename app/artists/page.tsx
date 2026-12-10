import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PublicShell from "@/components/PublicShell";
import ArtistCard from "@/components/ArtistCard";
import {
  getArtistsPageData,
  getPublishedArtists,
  getWebsiteSettings,
} from "@/lib/site-data";
import { getRequestLocale } from "@/lib/locale";
import { getMessages } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const page = await getArtistsPageData(locale);
  return {
    title: page.metaTitle || "Artists",
    description: page.metaDescription,
    alternates: { canonical: "/artists" },
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      url: "/artists",
    },
  };
}

export default async function ArtistsPage() {
  const locale = await getRequestLocale();
  const t = getMessages(locale);

  const [settings, page, artists] = await Promise.all([
    getWebsiteSettings(locale),
    getArtistsPageData(locale),
    getPublishedArtists(undefined, locale),
  ]);

  const logoUrl = settings.darkLogoUrl || settings.primaryLogoUrl || "/logo.png";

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

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
        {artists.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {artists.map((artist) => (
              <ArtistCard
                key={artist.id}
                artist={artist}
                logoUrl={logoUrl}
                locale={locale}
              />
            ))}
          </div>
        ) : (
          <div className="border border-border bg-muted/40 p-10 text-center sm:p-14">
            <p className="timecode text-xs uppercase text-accent">
              {t.artists.rosterTag}
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold text-foreground">
              {page.sections.emptyTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-[14.5px] leading-relaxed text-secondary">
              {page.sections.emptyDescription}
            </p>
            <div className="mt-7">
              <Link
                href="/submit"
                className="focus-ring inline-flex items-center gap-2 rounded-sm bg-primary px-6 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-ink"
              >
                {page.sections.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </section>
    </PublicShell>
  );
}
