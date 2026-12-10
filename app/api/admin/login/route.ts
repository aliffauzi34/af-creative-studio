import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  assertSameOrigin,
  createAdminSession,
  getClientIp,
  isAuthConfigured,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";
import {
  ensureDbConfigured,
  formatZodError,
  parseJsonBody,
} from "@/lib/api-helpers";

export async function POST(req: Request) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  if (!isAuthConfigured()) {
    return NextResponse.json(
      { error: "AUTH_SECRET environment variable must be configured." },
      { status: 503 }
    );
  }

  const ip = await getClientIp(req);
  const ipRl = await checkRateLimit(`login-ip:${ip}`, 15, 900);
  if (!ipRl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait 15 minutes and try again." },
      { status: 429 }
    );
  }

  const body = await parseJsonBody(req);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const acctRl = await checkRateLimit(`login-email:${email}`, 8, 900);
  if (!acctRl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts for this account. Please wait 15 minutes." },
      { status: 429 }
    );
  }

  const user = await prisma.adminUser.findUnique({
    where: { email },
  });

  if (!user || !user.isActive || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }

  // Clean up expired sessions opportunistically
  await prisma.adminSession
    .deleteMany({
      where: { userId: user.id, expiresAt: { lt: new Date() } },
    })
    .catch(() => {});

  await prisma.adminUser.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const session = await createAdminSession(user.id, req);
  const res = NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  });
  setSessionCookie(res, session.cookieValue, session.expiresAt);
  return res;
}
