import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import PublicShell from "@/components/PublicShell";
import ArtworkPlaceholder from "@/components/ArtworkPlaceholder";
import ShareButton from "@/components/ShareButton";
import {
  getPublishedReleaseBySlug,
  getWebsiteSettings,
} from "@/lib/site-data";
import { getRequestLocale } from "@/lib/locale";
import { formatLocalizedDate, getMessages } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const RELEASE_TYPE_LABEL: Record<string, string> = {
  SINGLE: "Single",
  EP: "EP",
  ALBUM: "Album",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getRequestLocale();
  const release = await getPublishedReleaseBySlug(slug, locale);
  if (!release) {
    return { title: "Release Not Found" };
  }

  const title = `${release.title} — ${release.artist.name}`;
  const description =
    release.description?.slice(0, 160) ||
    `${release.title} (${RELEASE_TYPE_LABEL[release.releaseType] || release.releaseType}) by ${release.artist.name} — AF Creative Studio.`;

  return {
    title,
    description,
    alternates: { canonical: `/music/${release.slug}` },
    openGraph: {
      title,
      description,
      type: "music.album",
      url: `/music/${release.slug}`,
      images: release.coverArtworkUrl
        ? [{ url: release.coverArtworkUrl, alt: release.title }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: release.coverArtworkUrl ? [release.coverArtworkUrl] : undefined,
    },
  };
}

export default async function ReleaseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getRequestLocale();
  const t = getMessages(locale);

  const [release, settings] = await Promise.all([
    getPublishedReleaseBySlug(slug, locale),
    getWebsiteSettings(locale),
  ]);

  if (!release) {
    notFound();
  }

  const streamingLinks = [
    release.spotifyUrl ? { label: "Spotify", url: release.spotifyUrl } : null,
    release.appleMusicUrl
      ? { label: "Apple Music", url: release.appleMusicUrl }
      : null,
    release.youtubeUrl ? { label: "YouTube", url: release.youtubeUrl } : null,
    ...release.otherStreamingLinks.map((l) => ({
      label: l.platform,
      url: l.url,
    })),
  ].filter((x): x is { label: string; url: string } => Boolean(x && x.url));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MusicAlbum",
    name: release.title,
    byArtist: {
      "@type": "MusicGroup",
      name: release.artist.name,
    },
    datePublished: new Date(release.releaseDate).toISOString().split("T")[0],
    genre: release.genre || undefined,
    image: release.coverArtworkUrl || undefined,
    publisher: {
      "@type": "Organization",
      name: settings.siteName,
    },
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-16">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <Link
            href="/music"
            className="focus-ring timecode inline-flex items-center gap-1.5 text-xs uppercase text-secondary transition hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.common.backToCatalog}
          </Link>
          <ShareButton
            title={`${release.title} — ${release.artist.name}`}
            locale={locale}
          />
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="border border-border bg-muted p-3">
              {release.coverArtworkUrl ? (
                <div className="aspect-square overflow-hidden border border-border bg-background">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={release.coverArtworkUrl}
                    alt={`${release.title} cover artwork`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <ArtworkPlaceholder
                  label={RELEASE_TYPE_LABEL[release.releaseType]}
                  title={release.title}
                  subtitle={release.artist.name}
                  logoUrl={settings.darkLogoUrl || settings.primaryLogoUrl}
                />
              )}
            </div>

            {streamingLinks.length > 0 && (
              <div className="mt-6 border border-border bg-background p-5">
                <p className="timecode text-[11px] uppercase text-accent">
                  {t.music.listenOn}
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  {streamingLinks.map((link) => (
                    <a
                      key={`${link.label}-${link.url}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-ring flex items-center justify-between rounded-sm border border-border px-4 py-2.5 text-sm font-medium text-foreground transition hover:border-foreground hover:bg-muted/60"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-4 w-4 text-secondary" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="timecode rounded-sm bg-primary px-2.5 py-1 text-[11px] font-medium uppercase text-accent">
                {RELEASE_TYPE_LABEL[release.releaseType] || release.releaseType}
              </span>
              {release.genre && (
                <span className="timecode text-xs uppercase text-secondary">
                  {release.genre}
                </span>
              )}
              {release.catalogNumber && (
                <span className="timecode text-xs uppercase text-secondary">
                  CAT // {release.catalogNumber}
                </span>
              )}
            </div>

            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              {release.title}
            </h1>

            <p className="mt-3 text-lg font-medium text-secondary">
              {t.common.by}{" "}
              <Link
                href={`/artists/${release.artist.slug}`}
                className="focus-ring text-foreground underline decoration-accent underline-offset-4 hover:text-primary/80"
              >
                {release.artist.name}
              </Link>
              {release.collaborators.length > 0 && (
                <span>
                  {" "}
                  {t.common.with}{" "}
                  {release.collaborators.map((c, idx) => (
                    <span key={c.artist.id}>
                      {idx > 0 ? ", " : ""}
                      <Link
                        href={`/artists/${c.artist.slug}`}
                        className="text-foreground underline decoration-border underline-offset-4 hover:decoration-accent"
                      >
                        {c.artist.name}
                      </Link>
                    </span>
                  ))}
                </span>
              )}
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-4 border-y border-border py-5 sm:grid-cols-3">
              <div>
                <dt className="timecode text-[10px] uppercase text-secondary">
                  {t.music.releaseDate}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {formatLocalizedDate(release.releaseDate, locale)}
                </dd>
              </div>
              <div>
                <dt className="timecode text-[10px] uppercase text-secondary">
                  {t.music.format}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {RELEASE_TYPE_LABEL[release.releaseType]}
                </dd>
              </div>
              <div>
                <dt className="timecode text-[10px] uppercase text-secondary">
                  {t.common.label}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {settings.siteName}
                </dd>
              </div>
            </dl>

            {release.description && (
              <div className="mt-8">
                <h2 className="timecode text-xs uppercase text-accent">
                  {t.music.releaseNotes}
                </h2>
                <p className="mt-3 whitespace-pre-line text-[15.5px] leading-relaxed text-secondary">
                  {release.description}
                </p>
              </div>
            )}

            {release.tracklist.length > 0 && (
              <div className="mt-10">
                <h2 className="timecode text-xs uppercase text-accent">
                  {t.music.tracklist}
                </h2>
                <ol className="mt-3 border border-border">
                  {release.tracklist.map((tr, idx) => (
                    <li
                      key={`${tr.number}-${idx}`}
                      className={`flex items-center justify-between px-4 py-3 text-sm ${
                        idx < release.tracklist.length - 1
                          ? "border-b border-border"
                          : ""
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span className="timecode text-xs text-secondary">
                          {String(tr.number).padStart(2, "0")}
                        </span>
                        <span className="font-medium text-foreground">
                          {tr.title}
                        </span>
                      </div>
                      {tr.duration && (
                        <span className="timecode text-xs text-secondary">
                          {tr.duration}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {(release.songwriterCredits || release.producerCredits) && (
              <div className="mt-10 grid grid-cols-1 gap-6 border-t border-border pt-8 sm:grid-cols-2">
                {release.songwriterCredits && (
                  <div>
                    <h2 className="timecode text-[11px] uppercase text-secondary">
                      {t.music.songwriterCredits}
                    </h2>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground">
                      {release.songwriterCredits}
                    </p>
                  </div>
                )}
                {release.producerCredits && (
                  <div>
                    <h2 className="timecode text-[11px] uppercase text-secondary">
                      {t.music.producerCredits}
                    </h2>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground">
                      {release.producerCredits}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </article>
    </PublicShell>
  );
}
