import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import type { AdminRole } from "@prisma/client";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export const ADMIN_SESSION_COOKIE = "af_admin_session";
const SESSION_TTL_DAYS = 7;

export interface AuthenticatedAdmin {
  sessionId: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: AdminRole;
  };
}

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV !== "production") {
    return "dev-only-ephemeral-secret-change-in-production";
  }
  throw new Error(
    "AUTH_SECRET environment variable must be set (minimum 16 characters) in production."
  );
}

export function isAuthConfigured(): boolean {
  if (process.env.NODE_ENV !== "production") return true;
  return Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.trim().length >= 16);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
  });
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, hexDigest] = parts;
  if (!salt || !hexDigest) return false;

  try {
    const expected = Buffer.from(hexDigest, "hex");
    const actual = crypto.scryptSync(password, salt, 64, {
      N: 16384,
      r: 8,
      p: 1,
    });
    if (expected.length !== actual.length) return false;
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function hashSessionToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function signToken(rawToken: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(rawToken)
    .digest("hex");
}

function verifySignedCookieValue(cookieValue: string): string | null {
  const dotIndex = cookieValue.indexOf(".");
  if (dotIndex <= 0) return null;

  const rawToken = cookieValue.slice(0, dotIndex);
  const sig = cookieValue.slice(dotIndex + 1);
  if (!rawToken || !sig || rawToken.length < 32) return null;

  try {
    const expectedSig = signToken(rawToken);
    const actualBuf = Buffer.from(sig, "hex");
    const expectedBuf = Buffer.from(expectedSig, "hex");
    if (actualBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(actualBuf, expectedBuf)) return null;
    return rawToken;
  } catch {
    return null;
  }
}

export async function getClientIp(req?: Request): Promise<string> {
  const headerSource = req ? req.headers : await headers();
  const forwarded = headerSource.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return headerSource.get("x-real-ip")?.trim() || "unknown";
}

export function assertSameOrigin(req: Request): NextResponse | null {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null;
  }

  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin) {
    // Allow same-origin requests without Origin header (e.g. non-browser CLI or same-origin curl if needed),
    // while validating Referer when Origin is omitted from browser requests.
    const referer = req.headers.get("referer");
    if (!referer || !host) return null;
    try {
      const refUrl = new URL(referer);
      if (refUrl.host === host) return null;
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    } catch {
      return NextResponse.json({ error: "Invalid referer" }, { status: 403 });
    }
  }

  try {
    const originUrl = new URL(origin);
    if (host && originUrl.host === host) {
      return null;
    }
    const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (configuredUrl) {
      const allowedUrl = new URL(configuredUrl);
      if (originUrl.host === allowedUrl.host) {
        return null;
      }
    }
  } catch {
    // fall through
  }

  return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
}

export async function createAdminSession(
  userId: string,
  req?: Request
): Promise<{ cookieValue: string; expiresAt: Date }> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  const userAgent = req?.headers.get("user-agent")?.slice(0, 250) ?? null;
  const ipAddress = await getClientIp(req);

  await prisma.adminSession.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
      userAgent,
      ipAddress,
    },
  });

  const signature = signToken(rawToken);
  return {
    cookieValue: `${rawToken}.${signature}`,
    expiresAt,
  };
}

export function setSessionCookie(
  response: NextResponse,
  cookieValue: string,
  expiresAt: Date
): void {
  response.cookies.set(ADMIN_SESSION_COOKIE, cookieValue, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentAdmin(): Promise<AuthenticatedAdmin | null> {
  if (!isDatabaseConfigured() || !isAuthConfigured()) {
    return null;
  }

  try {
    const cookieStore = await cookies();
    const rawCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    if (!rawCookie) return null;

    const rawToken = verifySignedCookieValue(rawCookie);
    if (!rawToken) return null;

    const tokenHash = hashSessionToken(rawToken);
    const session = await prisma.adminSession.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true,
          },
        },
      },
    });

    if (!session) return null;
    if (session.expiresAt <= new Date() || !session.user.isActive) {
      await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => {});
      return null;
    }

    return {
      sessionId: session.id,
      user: {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        role: session.user.role,
      },
    };
  } catch {
    return null;
  }
}

export async function requireAdminApi(
  allowedRoles?: AdminRole[]
): Promise<
  | { admin: AuthenticatedAdmin; error?: never }
  | { admin?: never; error: NextResponse }
> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      error: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(admin.user.role)) {
    return {
      error: NextResponse.json(
        { error: "Insufficient permissions for this action" },
        { status: 403 }
      ),
    };
  }

  return { admin };
}

export async function destroyCurrentSession(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    const cookieStore = await cookies();
    const rawCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    if (!rawCookie) return;
    const rawToken = verifySignedCookieValue(rawCookie);
    if (!rawToken) return;
    const tokenHash = hashSessionToken(rawToken);
    await prisma.adminSession.deleteMany({ where: { tokenHash } });
  } catch {
    // ignore
  }
}

export async function hasAnyAdminUser(): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  try {
    const count = await prisma.adminUser.count();
    return count > 0;
  } catch {
    return false;
  }
}
