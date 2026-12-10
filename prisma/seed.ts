import { PrismaClient, type Prisma } from "@prisma/client";
import {
  DEFAULT_NAVIGATION_ITEMS,
  DEFAULT_PAGES_MAP,
  DEFAULT_WEBSITE_SETTINGS,
} from "../lib/defaults";

const prisma = new PrismaClient();

async function main() {
  await prisma.websiteSettings.upsert({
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
      otherSocialLinks: DEFAULT_WEBSITE_SETTINGS.otherSocialLinks as unknown as Prisma.InputJsonValue,
      footerDescription: DEFAULT_WEBSITE_SETTINGS.footerDescription,
      footerCopyright: DEFAULT_WEBSITE_SETTINGS.footerCopyright,
      footerLinks: DEFAULT_WEBSITE_SETTINGS.footerLinks as unknown as Prisma.InputJsonValue,
      seoTitle: DEFAULT_WEBSITE_SETTINGS.seoTitle,
      seoDescription: DEFAULT_WEBSITE_SETTINGS.seoDescription,
      seoKeywords: DEFAULT_WEBSITE_SETTINGS.seoKeywords,
      canonicalBaseUrl: DEFAULT_WEBSITE_SETTINGS.canonicalBaseUrl,
    },
  });

  const existingNavCount = await prisma.navigationItem.count();
  if (existingNavCount === 0) {
    await prisma.navigationItem.createMany({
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
    await prisma.pageContent.upsert({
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

  console.log("Seeded default WebsiteSettings, NavigationItem, and PageContent.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
