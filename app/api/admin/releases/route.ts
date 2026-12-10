import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, requireAdminApi } from "@/lib/auth";
import { releaseSchema } from "@/lib/validation";
import { slugify } from "@/lib/slug";
import {
  ensureDbConfigured,
  formatZodError,
  isValidObjectId,
  parseJsonBody,
} from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const releases = await prisma.release.findMany({
    include: {
      artist: { select: { id: true, name: true, slug: true } },
      collaborators: {
        include: { artist: { select: { id: true, name: true, slug: true } } },
      },
    },
    orderBy: [{ releaseDate: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ releases });
}

export async function POST(req: Request) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const auth = await requireAdminApi(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  if (auth.error) return auth.error;

  const body = (await parseJsonBody(req)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const normalizedSlug =
    typeof body.slug === "string" && body.slug.trim()
      ? slugify(body.slug)
      : typeof body.title === "string"
        ? slugify(body.title)
        : "";

  const parsed = releaseSchema.safeParse({ ...body, slug: normalizedSlug });
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const releaseDate = new Date(parsed.data.releaseDate);
  if (Number.isNaN(releaseDate.getTime())) {
    return NextResponse.json({ error: "Invalid release date" }, { status: 400 });
  }

  const existing = await prisma.release.findUnique({
    where: { slug: parsed.data.slug },
  });
  if (existing) {
    return NextResponse.json(
      { error: `A release with slug "${parsed.data.slug}" already exists.` },
      { status: 409 }
    );
  }

  const artistExists = isValidObjectId(parsed.data.artistId)
    ? await prisma.artist.findUnique({
        where: { id: parsed.data.artistId },
        select: { id: true },
      })
    : null;
  if (!artistExists) {
    return NextResponse.json(
      { error: "Selected primary artist does not exist" },
      { status: 400 }
    );
  }

  const uniqueCollaborators = Array.from(
    new Set(
      parsed.data.collaboratorIds.filter((cid) => cid !== parsed.data.artistId)
    )
  );

  const created = await prisma.release.create({
    data: {
      title: parsed.data.title,
      slug: parsed.data.slug,
      artistId: parsed.data.artistId,
      releaseType: parsed.data.releaseType,
      releaseDate,
      genre: parsed.data.genre,
      description: parsed.data.description,
      coverArtworkUrl: parsed.data.coverArtworkUrl,
      catalogNumber: parsed.data.catalogNumber,
      songwriterCredits: parsed.data.songwriterCredits,
      producerCredits: parsed.data.producerCredits,
      spotifyUrl: parsed.data.spotifyUrl,
      appleMusicUrl: parsed.data.appleMusicUrl,
      youtubeUrl: parsed.data.youtubeUrl,
      otherStreamingLinks:
        parsed.data.otherStreamingLinks as unknown as Prisma.InputJsonValue,
      tracklist: parsed.data.tracklist as unknown as Prisma.InputJsonValue,
      translations: (parsed.data.translations ??
        {}) as unknown as Prisma.InputJsonValue,
      featured: parsed.data.featured,
      published: parsed.data.published,
      collaborators:
        uniqueCollaborators.length > 0
          ? {
              createMany: {
                data: uniqueCollaborators.map((artistId) => ({
                  artistId,
                  role: "Featured",
                })),
              },
            }
          : undefined,
    },
    include: {
      artist: { select: { id: true, name: true, slug: true } },
    },
  });

  revalidatePath("/");
  revalidatePath("/music");
  revalidatePath(`/music/${created.slug}`);
  revalidatePath(`/artists/${created.artist.slug}`);
  return NextResponse.json({ release: created }, { status: 201 });
}
