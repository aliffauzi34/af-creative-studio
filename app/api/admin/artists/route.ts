import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, requireAdminApi } from "@/lib/auth";
import { artistSchema } from "@/lib/validation";
import { slugify } from "@/lib/slug";
import {
  ensureDbConfigured,
  formatZodError,
  parseJsonBody,
} from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const artists = await prisma.artist.findMany({
    include: {
      _count: { select: { releases: true } },
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ artists });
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
      : typeof body.name === "string"
        ? slugify(body.name)
        : "";

  const parsed = artistSchema.safeParse({ ...body, slug: normalizedSlug });
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const existing = await prisma.artist.findUnique({
    where: { slug: parsed.data.slug },
  });
  if (existing) {
    return NextResponse.json(
      { error: `An artist with slug "${parsed.data.slug}" already exists.` },
      { status: 409 }
    );
  }

  const created = await prisma.artist.create({
    data: {
      name: parsed.data.name,
      slug: parsed.data.slug,
      biography: parsed.data.biography,
      photoUrl: parsed.data.photoUrl,
      genre: parsed.data.genre,
      country: parsed.data.country,
      spotifyUrl: parsed.data.spotifyUrl,
      appleMusicUrl: parsed.data.appleMusicUrl,
      youtubeUrl: parsed.data.youtubeUrl,
      instagramUrl: parsed.data.instagramUrl,
      tiktokUrl: parsed.data.tiktokUrl,
      otherLinks: parsed.data.otherLinks as unknown as Prisma.InputJsonValue,
      translations: (parsed.data.translations ??
        {}) as unknown as Prisma.InputJsonValue,
      featured: parsed.data.featured,
      published: parsed.data.published,
      sortOrder: parsed.data.sortOrder,
    },
  });

  revalidatePath("/");
  revalidatePath("/artists");
  revalidatePath(`/artists/${created.slug}`);
  return NextResponse.json({ artist: created }, { status: 201 });
}
