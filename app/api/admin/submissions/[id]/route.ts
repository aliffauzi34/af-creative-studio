import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, requireAdminApi } from "@/lib/auth";
import { submissionUpdateSchema } from "@/lib/validation";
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
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }
  const submission = await prisma.musicSubmission.findUnique({
    where: { id },
    include: {
      notes: { orderBy: { createdAt: "desc" } },
      history: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!submission) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  return NextResponse.json({ submission });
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
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }
  const body = await parseJsonBody(req);
  const parsed = submissionUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const existing = await prisma.musicSubmission.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  const hasStatusChange =
    parsed.data.status !== undefined && parsed.data.status !== existing.status;
  const hasNote = Boolean(parsed.data.note && parsed.data.note.trim().length > 0);

  if (!hasStatusChange && !hasNote) {
    return NextResponse.json(
      { error: "No status change or note provided" },
      { status: 400 }
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (hasStatusChange && parsed.data.status) {
      await tx.musicSubmission.update({
        where: { id },
        data: { status: parsed.data.status },
      });

      await tx.submissionStatusHistory.create({
        data: {
          submissionId: id,
          fromStatus: existing.status,
          toStatus: parsed.data.status,
          changedById: auth.admin.user.id,
          changedByName: auth.admin.user.name,
          comment: parsed.data.comment || "",
        },
      });
    }

    if (hasNote && parsed.data.note) {
      await tx.submissionNote.create({
        data: {
          submissionId: id,
          authorId: auth.admin.user.id,
          authorName: auth.admin.user.name,
          content: parsed.data.note.trim(),
        },
      });
    }

    return tx.musicSubmission.findUnique({
      where: { id },
      include: {
        notes: { orderBy: { createdAt: "desc" } },
        history: { orderBy: { createdAt: "desc" } },
      },
    });
  });

  return NextResponse.json({ submission: updated });
}
