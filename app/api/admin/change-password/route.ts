import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  assertSameOrigin,
  hashPassword,
  requireAdminApi,
  verifyPassword,
} from "@/lib/auth";
import { formatZodError, parseJsonBody } from "@/lib/api-helpers";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(10, "New password must be at least 10 characters").max(200),
});

export async function POST(req: Request) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await parseJsonBody(req);
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const user = await prisma.adminUser.findUnique({
    where: { id: auth.admin.user.id },
  });

  if (!user || !verifyPassword(parsed.data.currentPassword, user.passwordHash)) {
    return NextResponse.json(
      { error: "Current password is incorrect" },
      { status: 400 }
    );
  }

  await prisma.adminUser.update({
    where: { id: user.id },
    data: { passwordHash: hashPassword(parsed.data.newPassword) },
  });

  // Revoke other sessions on password change
  await prisma.adminSession.deleteMany({
    where: {
      userId: user.id,
      id: { not: auth.admin.sessionId },
    },
  });

  return NextResponse.json({ ok: true });
}
