import ReleasesManager from "@/components/admin/ReleasesManager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminReleasesPage() {
  const [releaseRows, artists] = await Promise.all([
    prisma.release.findMany({
      include: {
        artist: { select: { id: true, name: true } },
        collaborators: { select: { artistId: true } },
      },
      orderBy: [{ releaseDate: "desc" }, { createdAt: "desc" }],
    }),
    prisma.artist.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const releases = releaseRows.map((r) => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    artistId: r.artistId,
    artistName: r.artist.name,
    collaboratorIds: r.collaborators.map((c) => c.artistId),
    releaseType: r.releaseType,
    releaseDate: r.releaseDate.toISOString(),
    genre: r.genre,
    description: r.description,
    coverArtworkUrl: r.coverArtworkUrl,
    catalogNumber: r.catalogNumber,
    songwriterCredits: r.songwriterCredits,
    producerCredits: r.producerCredits,
    spotifyUrl: r.spotifyUrl,
    appleMusicUrl: r.appleMusicUrl,
    youtubeUrl: r.youtubeUrl,
    otherStreamingLinks: Array.isArray(r.otherStreamingLinks)
      ? (r.otherStreamingLinks as { platform: string; url: string }[])
      : [],
    tracklist: Array.isArray(r.tracklist)
      ? (r.tracklist as { number: number; title: string; duration?: string }[])
      : [],
    translations:
      r.translations && typeof r.translations === "object"
        ? (r.translations as { id?: { description?: string; genre?: string } })
        : { id: {} },
    featured: r.featured,
    published: r.published,
  }));

  return <ReleasesManager initialReleases={releases} artists={artists} />;
}
