import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, requireAdminApi } from "@/lib/auth";
import { getWebsiteSettings } from "@/lib/site-data";
import { websiteSettingsSchema } from "@/lib/validation";
import {
  ensureDbConfigured,
  formatZodError,
  parseJsonBody,
} from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const settings = await getWebsiteSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: Request) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const auth = await requireAdminApi(["SUPER_ADMIN", "ADMIN"]);
  if (auth.error) return auth.error;

  const body = await parseJsonBody(req);
  const parsed = websiteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const saved = await prisma.websiteSettings.upsert({
    where: { id: "default" },
    update: {
      siteName: d.siteName,
      tagline: d.tagline,
      description: d.description,
      primaryLogoUrl: d.primaryLogoUrl || "/logo.png",
      darkLogoUrl: d.darkLogoUrl || "/logo.png",
      lightLogoUrl: d.lightLogoUrl || "/logo-light.png",
      faviconUrl: d.faviconUrl || "/favicon.ico",
      ogImageUrl: d.ogImageUrl || "",
      heroLabel: d.heroLabel,
      heroTitle: d.heroTitle,
      heroDescription: d.heroDescription,
      heroArtworkUrl: d.heroArtworkUrl || "",
      heroPrimaryCtaLabel: d.heroPrimaryCtaLabel,
      heroPrimaryCtaHref: d.heroPrimaryCtaHref,
      heroSecondaryCtaLabel: d.heroSecondaryCtaLabel,
      heroSecondaryCtaHref: d.heroSecondaryCtaHref,
      primaryColor: d.primaryColor,
      accentColor: d.accentColor,
      backgroundColor: d.backgroundColor,
      contactEmail: d.contactEmail,
      businessPhone: d.businessPhone,
      location: d.location,
      instagramUrl: d.instagramUrl,
      youtubeUrl: d.youtubeUrl,
      tiktokUrl: d.tiktokUrl,
      spotifyUrl: d.spotifyUrl,
      otherSocialLinks: d.otherSocialLinks as unknown as Prisma.InputJsonValue,
      footerDescription: d.footerDescription,
      footerCopyright: d.footerCopyright,
      footerLinks: d.footerLinks as unknown as Prisma.InputJsonValue,
      seoTitle: d.seoTitle,
      seoDescription: d.seoDescription,
      seoKeywords: d.seoKeywords,
      canonicalBaseUrl: d.canonicalBaseUrl || "https://www.afcreative.my.id",
      translations: (d.translations ?? {}) as unknown as Prisma.InputJsonValue,
    },
    create: {
      id: "default",
      siteName: d.siteName,
      tagline: d.tagline,
      description: d.description,
      primaryLogoUrl: d.primaryLogoUrl || "/logo.png",
      darkLogoUrl: d.darkLogoUrl || "/logo.png",
      lightLogoUrl: d.lightLogoUrl || "/logo-light.png",
      faviconUrl: d.faviconUrl || "/favicon.ico",
      ogImageUrl: d.ogImageUrl || "",
      heroLabel: d.heroLabel,
      heroTitle: d.heroTitle,
      heroDescription: d.heroDescription,
      heroArtworkUrl: d.heroArtworkUrl || "",
      heroPrimaryCtaLabel: d.heroPrimaryCtaLabel,
      heroPrimaryCtaHref: d.heroPrimaryCtaHref,
      heroSecondaryCtaLabel: d.heroSecondaryCtaLabel,
      heroSecondaryCtaHref: d.heroSecondaryCtaHref,
      primaryColor: d.primaryColor,
      accentColor: d.accentColor,
      backgroundColor: d.backgroundColor,
      contactEmail: d.contactEmail,
      businessPhone: d.businessPhone,
      location: d.location,
      instagramUrl: d.instagramUrl,
      youtubeUrl: d.youtubeUrl,
      tiktokUrl: d.tiktokUrl,
      spotifyUrl: d.spotifyUrl,
      otherSocialLinks: d.otherSocialLinks as unknown as Prisma.InputJsonValue,
      footerDescription: d.footerDescription,
      footerCopyright: d.footerCopyright,
      footerLinks: d.footerLinks as unknown as Prisma.InputJsonValue,
      seoTitle: d.seoTitle,
      seoDescription: d.seoDescription,
      seoKeywords: d.seoKeywords,
      canonicalBaseUrl: d.canonicalBaseUrl || "https://www.afcreative.my.id",
      translations: (d.translations ?? {}) as unknown as Prisma.InputJsonValue,
    },
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ settings: saved });
}
