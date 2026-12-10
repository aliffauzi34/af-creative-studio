import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PublicReleaseDTO } from "@/lib/site-data";
import { formatLocalizedDate, getMessages, type Locale } from "@/lib/i18n";
import ArtworkPlaceholder from "@/components/ArtworkPlaceholder";

const RELEASE_TYPE_LABEL: Record<string, string> = {
  SINGLE: "Single",
  EP: "EP",
  ALBUM: "Album",
};

export default function ReleaseCard({
  release,
  logoUrl,
  featuredLayout = false,
  locale = "en",
}: {
  release: PublicReleaseDTO;
  logoUrl?: string;
  featuredLayout?: boolean;
  locale?: Locale;
}) {
  const t = getMessages(locale);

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

  return (
    <article
      className={`group flex flex-col border-t border-border pt-5 ${
        featuredLayout ? "lg:grid lg:grid-cols-12 lg:gap-8 lg:border lg:p-6" : ""
      }`}
    >
      <Link
        href={`/music/${release.slug}`}
        className={`focus-ring relative block overflow-hidden border border-border bg-muted ${
          featuredLayout ? "lg:col-span-5" : ""
        }`}
      >
        {release.coverArtworkUrl ? (
          <div className="aspect-square w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={release.coverArtworkUrl}
              alt={`${release.title} — ${release.artist.name}`}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.03]"
            />
          </div>
        ) : (
          <ArtworkPlaceholder
            label={RELEASE_TYPE_LABEL[release.releaseType] || release.releaseType}
            title={release.title}
            subtitle={release.artist.name}
            logoUrl={logoUrl}
          />
        )}
      </Link>

      <div
        className={`flex flex-1 flex-col justify-between ${
          featuredLayout ? "mt-5 lg:col-span-7 lg:mt-0" : "mt-4"
        }`}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="timecode inline-flex items-center gap-1.5 text-[10.5px] font-medium uppercase text-foreground/70">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {RELEASE_TYPE_LABEL[release.releaseType] || release.releaseType}
              {release.genre ? ` · ${release.genre}` : ""}
            </span>
            <time
              dateTime={new Date(release.releaseDate).toISOString()}
              className="timecode text-[11px] text-secondary"
            >
              {formatLocalizedDate(release.releaseDate, locale)}
            </time>
          </div>

          <h3
            className={`mt-2.5 font-display font-extrabold tracking-tight text-foreground ${
              featuredLayout ? "text-2xl sm:text-3xl" : "text-xl"
            }`}
          >
            <Link
              href={`/music/${release.slug}`}
              className="focus-ring rounded-sm transition hover:text-primary/80"
            >
              {release.title}
            </Link>
          </h3>

          <p className="mt-1 text-[14px] font-medium text-secondary">
            <Link
              href={`/artists/${release.artist.slug}`}
              className="focus-ring link-underline rounded-sm hover:text-foreground"
            >
              {release.artist.name}
            </Link>
            {release.collaborators.length > 0 && (
              <span className="text-secondary/80">
                {" "}
                {t.common.feat}{" "}
                {release.collaborators.map((c, idx) => (
                  <span key={c.artist.id}>
                    {idx > 0 ? ", " : ""}
                    <Link
                      href={`/artists/${c.artist.slug}`}
                      className="hover:text-foreground"
                    >
                      {c.artist.name}
                    </Link>
                  </span>
                ))}
              </span>
            )}
          </p>

          {featuredLayout && release.description && (
            <p className="mt-4 line-clamp-3 text-[14.5px] leading-relaxed text-secondary">
              {release.description}
            </p>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3.5">
          <div className="flex flex-wrap gap-2">
            {streamingLinks.slice(0, 3).map((link) => (
              <a
                key={`${link.label}-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex items-center gap-1 rounded-sm border border-border px-2.5 py-1 text-[11.5px] font-medium text-foreground/80 transition hover:border-foreground/40 hover:text-foreground"
              >
                {link.label}
                <ArrowUpRight className="h-3 w-3" />
              </a>
            ))}
          </div>

          <Link
            href={`/music/${release.slug}`}
            className="focus-ring timecode inline-flex items-center gap-1 text-[11px] font-medium uppercase text-foreground transition hover:text-accent"
          >
            {t.common.details}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
