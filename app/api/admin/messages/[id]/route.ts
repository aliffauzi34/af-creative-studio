import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, requireAdminApi } from "@/lib/auth";
import {
  ensureDbConfigured,
  formatZodError,
  isValidObjectId,
  parseJsonBody,
} from "@/lib/api-helpers";

const patchMessageSchema = z.object({
  isRead: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  internalNotes: z.string().trim().max(4000).optional(),
});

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
    return NextResponse.json({ error: "Message not found" }, { status: 404 });
  }
  const body = await parseJsonBody(req);
  const parsed = patchMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.contactMessage.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ message: updated });
  } catch {
    return NextResponse.json({ error: "Message not found" }, { status: 404 });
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
    return NextResponse.json({ error: "Message not found" }, { status: 404 });
  }
  try {
    await prisma.contactMessage.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Message not found" }, { status: 404 });
  }
}
