import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PublicArtistDTO } from "@/lib/site-data";
import { getMessages, type Locale } from "@/lib/i18n";
import ArtworkPlaceholder from "@/components/ArtworkPlaceholder";

export default function ArtistCard({
  artist,
  logoUrl,
  locale = "en",
}: {
  artist: PublicArtistDTO;
  logoUrl?: string;
  locale?: Locale;
}) {
  const t = getMessages(locale);

  const links = [
    artist.spotifyUrl ? { label: "Spotify", url: artist.spotifyUrl } : null,
    artist.appleMusicUrl
      ? { label: "Apple Music", url: artist.appleMusicUrl }
      : null,
    artist.youtubeUrl ? { label: "YouTube", url: artist.youtubeUrl } : null,
    artist.instagramUrl
      ? { label: "Instagram", url: artist.instagramUrl }
      : null,
    artist.tiktokUrl ? { label: "TikTok", url: artist.tiktokUrl } : null,
    ...artist.otherLinks,
  ].filter((x): x is { label: string; url: string } => Boolean(x && x.url));

  return (
    <article className="group flex flex-col border-t border-border pt-5">
      <Link
        href={`/artists/${artist.slug}`}
        className="focus-ring relative block overflow-hidden border border-border bg-muted"
      >
        {artist.photoUrl ? (
          <div className="aspect-[4/5] w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={artist.photoUrl}
              alt={artist.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.03]"
            />
          </div>
        ) : (
          <ArtworkPlaceholder
            aspect="portrait"
            label={artist.genre || "ARTIST"}
            title={artist.name}
            subtitle={artist.country || "AF CREATIVE STUDIO"}
            logoUrl={logoUrl}
          />
        )}
      </Link>

      <div className="mt-4 flex flex-1 flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="timecode text-[10.5px] uppercase text-secondary">
              {artist.genre || t.common.independentArtist}
            </span>
            {artist.country && (
              <span className="timecode text-[10.5px] uppercase text-secondary/75">
                {artist.country}
              </span>
            )}
          </div>

          <h3 className="mt-2 font-display text-xl font-extrabold tracking-tight text-foreground">
            <Link
              href={`/artists/${artist.slug}`}
              className="focus-ring rounded-sm transition hover:text-primary/80"
            >
              {artist.name}
            </Link>
          </h3>

          {artist.biography && (
            <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-secondary">
              {artist.biography}
            </p>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3.5">
          <div className="flex flex-wrap gap-2">
            {links.slice(0, 3).map((l) => (
              <a
                key={`${l.label}-${l.url}`}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring rounded-sm border border-border px-2.5 py-1 text-[11px] font-medium text-foreground/80 transition hover:border-foreground/40 hover:text-foreground"
              >
                {l.label}
              </a>
            ))}
          </div>

          <Link
            href={`/artists/${artist.slug}`}
            className="focus-ring timecode inline-flex items-center gap-1 text-[11px] font-medium uppercase text-foreground transition hover:text-accent"
          >
            {t.common.profile}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
