import ArtistsManager from "@/components/admin/ArtistsManager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminArtistsPage() {
  const rows = await prisma.artist.findMany({
    include: { _count: { select: { releases: true } } },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  const artists = rows.map((a) => ({
    id: a.id,
    name: a.name,
    slug: a.slug,
    biography: a.biography,
    photoUrl: a.photoUrl,
    genre: a.genre,
    country: a.country,
    spotifyUrl: a.spotifyUrl,
    appleMusicUrl: a.appleMusicUrl,
    youtubeUrl: a.youtubeUrl,
    instagramUrl: a.instagramUrl,
    tiktokUrl: a.tiktokUrl,
    otherLinks: Array.isArray(a.otherLinks)
      ? (a.otherLinks as { label: string; url: string }[])
      : [],
    translations:
      a.translations && typeof a.translations === "object"
        ? (a.translations as {
            id?: { biography?: string; genre?: string; country?: string };
          })
        : { id: {} },
    featured: a.featured,
    published: a.published,
    sortOrder: a.sortOrder,
    releaseCount: a._count.releases,
  }));

  return <ArtistsManager initialArtists={artists} />;
}
