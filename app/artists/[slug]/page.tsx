import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import PublicShell from "@/components/PublicShell";
import ArtworkPlaceholder from "@/components/ArtworkPlaceholder";
import ReleaseCard from "@/components/ReleaseCard";
import {
  getPublishedArtistBySlug,
  getWebsiteSettings,
} from "@/lib/site-data";
import { getRequestLocale } from "@/lib/locale";
import { getMessages } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getRequestLocale();
  const data = await getPublishedArtistBySlug(slug, locale);
  if (!data) {
    return { title: "Artist Not Found" };
  }

  const { artist } = data;
  const description =
    artist.biography?.slice(0, 160) ||
    `${artist.name} — AF Creative Studio.`;

  return {
    title: artist.name,
    description,
    alternates: { canonical: `/artists/${artist.slug}` },
    openGraph: {
      title: artist.name,
      description,
      url: `/artists/${artist.slug}`,
      images: artist.photoUrl
        ? [{ url: artist.photoUrl, alt: artist.name }]
        : undefined,
    },
  };
}

export default async function ArtistDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getRequestLocale();
  const t = getMessages(locale);

  const [data, settings] = await Promise.all([
    getPublishedArtistBySlug(slug, locale),
    getWebsiteSettings(locale),
  ]);

  if (!data) {
    notFound();
  }

  const { artist, releases } = data;
  const logoUrl = settings.darkLogoUrl || settings.primaryLogoUrl || "/logo.png";

  const streamingLinks = [
    artist.spotifyUrl ? { label: "Spotify", url: artist.spotifyUrl } : null,
    artist.appleMusicUrl
      ? { label: "Apple Music", url: artist.appleMusicUrl }
      : null,
    artist.youtubeUrl ? { label: "YouTube", url: artist.youtubeUrl } : null,
  ].filter((x): x is { label: string; url: string } => Boolean(x && x.url));

  const socialLinks = [
    artist.instagramUrl
      ? { label: "Instagram", url: artist.instagramUrl }
      : null,
    artist.tiktokUrl ? { label: "TikTok", url: artist.tiktokUrl } : null,
    ...artist.otherLinks,
  ].filter((x): x is { label: string; url: string } => Boolean(x && x.url));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MusicGroup",
    name: artist.name,
    genre: artist.genre || undefined,
    image: artist.photoUrl || undefined,
    sameAs: [...streamingLinks, ...socialLinks].map((l) => l.url),
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-16">
        <div className="mb-8 border-b border-border pb-4">
          <Link
            href="/artists"
            className="focus-ring timecode inline-flex items-center gap-1.5 text-xs uppercase text-secondary transition hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.common.allArtists}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="border border-border bg-muted p-3">
              {artist.photoUrl ? (
                <div className="aspect-[4/5] overflow-hidden border border-border bg-background">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={artist.photoUrl}
                    alt={artist.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <ArtworkPlaceholder
                  aspect="portrait"
                  label={artist.genre || "ARTIST"}
                  title={artist.name}
                  subtitle={artist.country || settings.siteName}
                  logoUrl={logoUrl}
                />
              )}
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3">
              {artist.genre && (
                <span className="timecode rounded-sm bg-primary px-2.5 py-1 text-[11px] font-medium uppercase text-accent">
                  {artist.genre}
                </span>
              )}
              {artist.country && (
                <span className="timecode text-xs uppercase text-secondary">
                  {artist.country}
                </span>
              )}
            </div>

            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              {artist.name}
            </h1>

            {artist.biography ? (
              <div className="mt-6">
                <h2 className="timecode text-xs uppercase text-accent">
                  {t.artists.biography}
                </h2>
                <p className="mt-3 whitespace-pre-line text-[15.5px] leading-relaxed text-secondary">
                  {artist.biography}
                </p>
              </div>
            ) : (
              <p className="mt-6 text-[15px] text-secondary">
                {t.artists.fallbackBioPrefix} {settings.siteName}.
              </p>
            )}

            {(streamingLinks.length > 0 || socialLinks.length > 0) && (
              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-border pt-7 sm:grid-cols-2">
                {streamingLinks.length > 0 && (
                  <div>
                    <h2 className="timecode text-[11px] uppercase text-secondary">
                      {t.artists.streamingPlatforms}
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {streamingLinks.map((l) => (
                        <a
                          key={`${l.label}-${l.url}`}
                          href={l.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="focus-ring inline-flex items-center gap-1 rounded-sm border border-border px-3.5 py-2 text-xs font-medium text-foreground transition hover:border-foreground"
                        >
                          {l.label}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {socialLinks.length > 0 && (
                  <div>
                    <h2 className="timecode text-[11px] uppercase text-secondary">
                      {t.artists.socialChannels}
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {socialLinks.map((l) => (
                        <a
                          key={`${l.label}-${l.url}`}
                          href={l.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="focus-ring inline-flex items-center gap-1 rounded-sm border border-border px-3.5 py-2 text-xs font-medium text-foreground transition hover:border-foreground"
                        >
                          {l.label}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <section className="mt-16 border-t border-border pt-12">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="timecode text-xs uppercase text-accent">
                {t.artists.discography}
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {t.artists.releasesBy} {artist.name}
              </h2>
            </div>
            <Link
              href="/music"
              className="focus-ring timecode text-xs uppercase text-secondary hover:text-foreground"
            >
              {t.common.fullCatalog}
            </Link>
          </div>

          {releases.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {releases.map((release) => (
                <ReleaseCard
                  key={release.id}
                  release={release}
                  logoUrl={logoUrl}
                  locale={locale}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 border border-border bg-muted/40 p-8 text-sm text-secondary">
              {t.artists.noReleasesLinked}
            </div>
          )}
        </section>
      </div>
    </PublicShell>
  );
}
