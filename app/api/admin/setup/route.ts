import crypto from "crypto";
import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  assertSameOrigin,
  createAdminSession,
  getClientIp,
  hashPassword,
  isAuthConfigured,
  setSessionCookie,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { setupAdminSchema } from "@/lib/validation";
import {
  DEFAULT_NAVIGATION_ITEMS,
  DEFAULT_PAGES_MAP,
  DEFAULT_WEBSITE_SETTINGS,
} from "@/lib/defaults";
import {
  ensureDbConfigured,
  formatZodError,
  parseJsonBody,
} from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const dbErr = ensureDbConfigured();
  if (dbErr) {
    return NextResponse.json({
      setupRequired: false,
      databaseConfigured: false,
      tokenRequired: Boolean(process.env.ADMIN_SETUP_TOKEN),
    });
  }

  try {
    const count = await prisma.adminUser.count();
    return NextResponse.json({
      setupRequired: count === 0,
      databaseConfigured: true,
      tokenRequired: Boolean(process.env.ADMIN_SETUP_TOKEN?.trim()),
    });
  } catch {
    return NextResponse.json({
      setupRequired: false,
      databaseConfigured: false,
      tokenRequired: Boolean(process.env.ADMIN_SETUP_TOKEN),
    });
  }
}

export async function POST(req: Request) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  if (!isAuthConfigured()) {
    return NextResponse.json(
      { error: "AUTH_SECRET environment variable must be configured first." },
      { status: 503 }
    );
  }

  const ip = await getClientIp(req);
  const rl = await checkRateLimit(`admin-setup:${ip}`, 10, 900);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429 }
    );
  }

  const body = await parseJsonBody(req);
  const parsed = setupAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const requiredToken = process.env.ADMIN_SETUP_TOKEN?.trim();
  if (requiredToken) {
    const providedBuf = Buffer.from(parsed.data.setupToken || "", "utf8");
    const expectedBuf = Buffer.from(requiredToken, "utf8");
    if (
      providedBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(providedBuf, expectedBuf)
    ) {
      return NextResponse.json(
        { error: "Invalid setup token" },
        { status: 403 }
      );
    }
  }

  try {
    const createdUser = await prisma.$transaction(async (tx) => {
      const existingCount = await tx.adminUser.count();
      if (existingCount > 0) {
        throw new Error("ALREADY_INITIALIZED");
      }

      const user = await tx.adminUser.create({
        data: {
          name: parsed.data.name,
          email: parsed.data.email.toLowerCase(),
          passwordHash: hashPassword(parsed.data.password),
          role: "SUPER_ADMIN",
          isActive: true,
          lastLoginAt: new Date(),
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
        },
      });

      await tx.websiteSettings.upsert({
        where: { id: "default" },
        update: {},
        create: {
          id: "default",
          siteName: DEFAULT_WEBSITE_SETTINGS.siteName,
          tagline: DEFAULT_WEBSITE_SETTINGS.tagline,
          description: DEFAULT_WEBSITE_SETTINGS.description,
          primaryLogoUrl: DEFAULT_WEBSITE_SETTINGS.primaryLogoUrl,
          darkLogoUrl: DEFAULT_WEBSITE_SETTINGS.darkLogoUrl,
          lightLogoUrl: DEFAULT_WEBSITE_SETTINGS.lightLogoUrl,
          faviconUrl: DEFAULT_WEBSITE_SETTINGS.faviconUrl,
          ogImageUrl: DEFAULT_WEBSITE_SETTINGS.ogImageUrl,
          heroLabel: DEFAULT_WEBSITE_SETTINGS.heroLabel,
          heroTitle: DEFAULT_WEBSITE_SETTINGS.heroTitle,
          heroDescription: DEFAULT_WEBSITE_SETTINGS.heroDescription,
          heroArtworkUrl: DEFAULT_WEBSITE_SETTINGS.heroArtworkUrl,
          heroPrimaryCtaLabel: DEFAULT_WEBSITE_SETTINGS.heroPrimaryCtaLabel,
          heroPrimaryCtaHref: DEFAULT_WEBSITE_SETTINGS.heroPrimaryCtaHref,
          heroSecondaryCtaLabel: DEFAULT_WEBSITE_SETTINGS.heroSecondaryCtaLabel,
          heroSecondaryCtaHref: DEFAULT_WEBSITE_SETTINGS.heroSecondaryCtaHref,
          primaryColor: DEFAULT_WEBSITE_SETTINGS.primaryColor,
          accentColor: DEFAULT_WEBSITE_SETTINGS.accentColor,
          backgroundColor: DEFAULT_WEBSITE_SETTINGS.backgroundColor,
          contactEmail: DEFAULT_WEBSITE_SETTINGS.contactEmail,
          businessPhone: DEFAULT_WEBSITE_SETTINGS.businessPhone,
          location: DEFAULT_WEBSITE_SETTINGS.location,
          instagramUrl: DEFAULT_WEBSITE_SETTINGS.instagramUrl,
          youtubeUrl: DEFAULT_WEBSITE_SETTINGS.youtubeUrl,
          tiktokUrl: DEFAULT_WEBSITE_SETTINGS.tiktokUrl,
          spotifyUrl: DEFAULT_WEBSITE_SETTINGS.spotifyUrl,
          otherSocialLinks:
            DEFAULT_WEBSITE_SETTINGS.otherSocialLinks as unknown as Prisma.InputJsonValue,
          footerDescription: DEFAULT_WEBSITE_SETTINGS.footerDescription,
          footerCopyright: DEFAULT_WEBSITE_SETTINGS.footerCopyright,
          footerLinks:
            DEFAULT_WEBSITE_SETTINGS.footerLinks as unknown as Prisma.InputJsonValue,
          seoTitle: DEFAULT_WEBSITE_SETTINGS.seoTitle,
          seoDescription: DEFAULT_WEBSITE_SETTINGS.seoDescription,
          seoKeywords: DEFAULT_WEBSITE_SETTINGS.seoKeywords,
          canonicalBaseUrl: DEFAULT_WEBSITE_SETTINGS.canonicalBaseUrl,
        },
      });

      const navCount = await tx.navigationItem.count();
      if (navCount === 0) {
        await tx.navigationItem.createMany({
          data: DEFAULT_NAVIGATION_ITEMS.map((item) => ({
            label: item.label,
            href: item.href,
            location: item.location,
            order: item.order,
            isVisible: item.isVisible,
            isPrimaryCta: item.isPrimaryCta,
            openInNewTab: item.openInNewTab,
          })),
        });
      }

      for (const [slug, page] of Object.entries(DEFAULT_PAGES_MAP)) {
        await tx.pageContent.upsert({
          where: { slug },
          update: {},
          create: {
            slug,
            title: page.title,
            metaTitle: page.metaTitle,
            metaDescription: page.metaDescription,
            ogImageUrl: "",
            sections: page.sections as Prisma.InputJsonValue,
          },
        });
      }

      return user;
    });

    const session = await createAdminSession(createdUser.id, req);
    const res = NextResponse.json({ user: createdUser }, { status: 201 });
    setSessionCookie(res, session.cookieValue, session.expiresAt);
    return res;
  } catch (err) {
    if (err instanceof Error && err.message === "ALREADY_INITIALIZED") {
      return NextResponse.json(
        { error: "Admin account already exists. Please sign in at /admin/login." },
        { status: 403 }
      );
    }
    console.error("Admin setup error:", err);
    return NextResponse.json(
      { error: "Failed to initialize admin account. Ensure database migrations have been applied." },
      { status: 500 }
    );
  }
}
