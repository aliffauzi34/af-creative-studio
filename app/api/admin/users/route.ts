import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, hashPassword, requireAdminApi } from "@/lib/auth";
import { createAdminUserSchema } from "@/lib/validation";
import {
  ensureDbConfigured,
  formatZodError,
  parseJsonBody,
} from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi(["SUPER_ADMIN", "ADMIN"]);
  if (auth.error) return auth.error;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const users = await prisma.adminUser.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const auth = await requireAdminApi(["SUPER_ADMIN"]);
  if (auth.error) return auth.error;

  const body = await parseJsonBody(req);
  const parsed = createAdminUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An admin user with this email already exists" },
      { status: 409 }
    );
  }

  const user = await prisma.adminUser.create({
    data: {
      name: parsed.data.name,
      email,
      passwordHash: hashPassword(parsed.data.password),
      role: parsed.data.role,
      isActive: true,
    },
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

  return NextResponse.json({ user }, { status: 201 });
}
