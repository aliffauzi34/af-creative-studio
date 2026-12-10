import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, requireAdminApi } from "@/lib/auth";
import { artistSchema } from "@/lib/validation";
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
    return NextResponse.json({ error: "Artist not found" }, { status: 404 });
  }
  const artist = await prisma.artist.findUnique({
    where: { id },
    include: { _count: { select: { releases: true } } },
  });

  if (!artist) {
    return NextResponse.json({ error: "Artist not found" }, { status: 404 });
  }
  return NextResponse.json({ artist });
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
    return NextResponse.json({ error: "Artist not found" }, { status: 404 });
  }
  const body = await parseJsonBody(req);
  const parsed = artistSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  if (parsed.data.slug) {
    const conflict = await prisma.artist.findFirst({
      where: { slug: parsed.data.slug, id: { not: id } },
    });
    if (conflict) {
      return NextResponse.json(
        { error: `Slug "${parsed.data.slug}" is already used by another artist.` },
        { status: 409 }
      );
    }
  }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.otherLinks !== undefined) {
    updateData.otherLinks = parsed.data.otherLinks as unknown as Prisma.InputJsonValue;
  }
  if (parsed.data.translations !== undefined) {
    updateData.translations = parsed.data.translations as unknown as Prisma.InputJsonValue;
  }

  try {
    const updated = await prisma.artist.update({
      where: { id },
      data: updateData,
    });
    revalidatePath("/");
    revalidatePath("/artists");
    revalidatePath(`/artists/${updated.slug}`);
    revalidatePath("/music");
    return NextResponse.json({ artist: updated });
  } catch {
    return NextResponse.json({ error: "Artist not found" }, { status: 404 });
  }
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
    return NextResponse.json({ error: "Artist not found" }, { status: 404 });
  }
  const releaseCount = await prisma.release.count({ where: { artistId: id } });
  if (releaseCount > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete this artist while ${releaseCount} release(s) are assigned to them. Reassign or delete those releases first.`,
      },
      { status: 409 }
    );
  }

  try {
    await prisma.artist.delete({ where: { id } });
    revalidatePath("/");
    revalidatePath("/artists");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Artist not found" }, { status: 404 });
  }
}
