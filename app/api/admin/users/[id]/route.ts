import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, hashPassword, requireAdminApi } from "@/lib/auth";
import { updateAdminUserSchema } from "@/lib/validation";
import {
  ensureDbConfigured,
  formatZodError,
  isValidObjectId,
  parseJsonBody,
} from "@/lib/api-helpers";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const auth = await requireAdminApi(["SUPER_ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Admin user not found" }, { status: 404 });
  }
  const body = await parseJsonBody(req);
  const parsed = updateAdminUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  if (id === auth.admin.user.id && parsed.data.isActive === false) {
    return NextResponse.json(
      { error: "You cannot deactivate your own active account" },
      { status: 400 }
    );
  }

  if (id === auth.admin.user.id && parsed.data.role && parsed.data.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "You cannot demote your own SUPER_ADMIN role" },
      { status: 400 }
    );
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.role !== undefined) updateData.role = parsed.data.role;
  if (parsed.data.isActive !== undefined) updateData.isActive = parsed.data.isActive;
  if (parsed.data.newPassword !== undefined) {
    updateData.passwordHash = hashPassword(parsed.data.newPassword);
  }

  try {
    const updated = await prisma.adminUser.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    if (parsed.data.isActive === false || parsed.data.newPassword !== undefined) {
      await prisma.adminSession.deleteMany({ where: { userId: id } });
    }

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "Admin user not found" }, { status: 404 });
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

  const auth = await requireAdminApi(["SUPER_ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Admin user not found" }, { status: 404 });
  }
  if (id === auth.admin.user.id) {
    return NextResponse.json(
      { error: "You cannot delete your own account" },
      { status: 400 }
    );
  }

  try {
    await prisma.adminUser.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Admin user not found" }, { status: 404 });
  }
}
