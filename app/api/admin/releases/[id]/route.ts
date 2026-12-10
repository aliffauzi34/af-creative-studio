import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, requireAdminApi } from "@/lib/auth";
import { releaseSchema } from "@/lib/validation";
import {
  ensureDbConfigured,
  formatZodError,
  isValidObjectId,
  parseJsonBody,
} from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Release not found" }, { status: 404 });
  }
  const release = await prisma.release.findUnique({
    where: { id },
    include: {
      artist: { select: { id: true, name: true, slug: true } },
      collaborators: {
        include: { artist: { select: { id: true, name: true, slug: true } } },
      },
    },
  });

  if (!release) {
    return NextResponse.json({ error: "Release not found" }, { status: 404 });
  }
  return NextResponse.json({ release });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const auth = await requireAdminApi(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Release not found" }, { status: 404 });
  }
  const body = await parseJsonBody(req);
  const parsed = releaseSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  if (parsed.data.slug) {
    const conflict = await prisma.release.findFirst({
      where: { slug: parsed.data.slug, id: { not: id } },
    });
    if (conflict) {
      return NextResponse.json(
        { error: `Slug "${parsed.data.slug}" is already used by another release.` },
        { status: 409 }
      );
    }
  }

  const existing = await prisma.release.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Release not found" }, { status: 404 });
  }

  const updateData: Record<string, unknown> = { ...parsed.data };
  delete updateData.collaboratorIds;

  if (parsed.data.releaseDate !== undefined) {
    const dt = new Date(parsed.data.releaseDate);
    if (Number.isNaN(dt.getTime())) {
      return NextResponse.json({ error: "Invalid release date" }, { status: 400 });
    }
    updateData.releaseDate = dt;
  }

  if (parsed.data.otherStreamingLinks !== undefined) {
    updateData.otherStreamingLinks =
      parsed.data.otherStreamingLinks as unknown as Prisma.InputJsonValue;
  }
  if (parsed.data.tracklist !== undefined) {
    updateData.tracklist =
      parsed.data.tracklist as unknown as Prisma.InputJsonValue;
  }
  if (parsed.data.translations !== undefined) {
    updateData.translations =
      parsed.data.translations as unknown as Prisma.InputJsonValue;
  }

  const targetArtistId = parsed.data.artistId ?? existing.artistId;

  const updated = await prisma.$transaction(async (tx) => {
    if (parsed.data.collaboratorIds !== undefined) {
      await tx.releaseArtist.deleteMany({ where: { releaseId: id } });
      const uniqueCollaborators = Array.from(
        new Set(
          parsed.data.collaboratorIds.filter((cid) => cid !== targetArtistId)
        )
      );
      if (uniqueCollaborators.length > 0) {
        await tx.releaseArtist.createMany({
          data: uniqueCollaborators.map((artistId) => ({
            releaseId: id,
            artistId,
            role: "Featured",
          })),
        });
      }
    }

    return tx.release.update({
      where: { id },
      data: updateData,
      include: {
        artist: { select: { id: true, name: true, slug: true } },
        collaborators: {
          include: { artist: { select: { id: true, name: true, slug: true } } },
        },
      },
    });
  });

  revalidatePath("/");
  revalidatePath("/music");
  revalidatePath(`/music/${updated.slug}`);
  revalidatePath("/artists");
  revalidatePath(`/artists/${updated.artist.slug}`);
  return NextResponse.json({ release: updated });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const auth = await requireAdminApi(["SUPER_ADMIN", "ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Release not found" }, { status: 404 });
  }
  try {
    await prisma.release.delete({ where: { id } });
    revalidatePath("/");
    revalidatePath("/music");
    revalidatePath("/artists");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Release not found" }, { status: 404 });
  }
}
