import type { ReleaseType } from "@prisma/client";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import {
  DEFAULT_ABOUT_SECTIONS,
  DEFAULT_ARTISTS_SECTIONS,
  DEFAULT_CONTACT_SECTIONS,
  DEFAULT_DISTRIBUTION_SECTIONS,
  DEFAULT_HOME_SECTIONS,
  DEFAULT_MUSIC_SECTIONS,
  DEFAULT_NAVIGATION_ITEMS,
  DEFAULT_PAGES_MAP,
  DEFAULT_SUBMIT_SECTIONS,
  DEFAULT_WEBSITE_SETTINGS,
  type AboutPageSections,
  type CatalogPageSections,
  type ContactPageSections,
  type DistributionPageSections,
  type FooterLink,
  type HomeSectionsContent,
  type NavigationItemData,
  type SocialLink,
  type StreamingLink,
  type TrackItem,
  type WebsiteSettingsData,
} from "@/lib/defaults";

function asArray<T>(val: unknown, fallback: T[]): T[] {
  return Array.isArray(val) ? (val as T[]) : fallback;
}

function mergeObject<T extends object>(defaults: T, raw: unknown): T {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return defaults;
  }
  return { ...defaults, ...(raw as Partial<T>) };
}

export async function getWebsiteSettings(): Promise<WebsiteSettingsData> {
  if (!isDatabaseConfigured()) {
    return DEFAULT_WEBSITE_SETTINGS;
  }
  try {
    const row = await prisma.websiteSettings.findUnique({
      where: { id: "default" },
    });
    if (!row) return DEFAULT_WEBSITE_SETTINGS;
    return {
      id: row.id,
      siteName: row.siteName,
      tagline: row.tagline,
      description: row.description,
      primaryLogoUrl: row.primaryLogoUrl || "/logo.png",
      darkLogoUrl: row.darkLogoUrl || "/logo.png",
      lightLogoUrl: row.lightLogoUrl || "/logo-light.png",
      faviconUrl: row.faviconUrl || "/favicon.ico",
      ogImageUrl: row.ogImageUrl || "",
      heroLabel: row.heroLabel,
      heroTitle: row.heroTitle,
      heroDescription: row.heroDescription,
      heroArtworkUrl: row.heroArtworkUrl || "",
      heroPrimaryCtaLabel: row.heroPrimaryCtaLabel,
      heroPrimaryCtaHref: row.heroPrimaryCtaHref,
      heroSecondaryCtaLabel: row.heroSecondaryCtaLabel,
      heroSecondaryCtaHref: row.heroSecondaryCtaHref,
      primaryColor: row.primaryColor || "#172444",
      accentColor: row.accentColor || "#E8B93F",
      backgroundColor: row.backgroundColor || "#FFFFFF",
      contactEmail: row.contactEmail,
      businessPhone: row.businessPhone,
      location: row.location,
      instagramUrl: row.instagramUrl,
      youtubeUrl: row.youtubeUrl,
      tiktokUrl: row.tiktokUrl,
      spotifyUrl: row.spotifyUrl,
      otherSocialLinks: asArray<SocialLink>(row.otherSocialLinks, []),
      footerDescription: row.footerDescription,
      footerCopyright: row.footerCopyright,
      footerLinks: asArray<FooterLink>(
        row.footerLinks,
        DEFAULT_WEBSITE_SETTINGS.footerLinks
      ),
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
      seoKeywords: row.seoKeywords,
      canonicalBaseUrl: row.canonicalBaseUrl || "https://www.afcreative.my.id",
    };
  } catch {
    return DEFAULT_WEBSITE_SETTINGS;
  }
}

export async function getHeaderNavigation(): Promise<NavigationItemData[]> {
  if (!isDatabaseConfigured()) {
    return DEFAULT_NAVIGATION_ITEMS;
  }
  try {
    const items = await prisma.navigationItem.findMany({
      where: { location: "HEADER", isVisible: true },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });
    if (items.length === 0) {
      const total = await prisma.navigationItem.count();
      return total === 0 ? DEFAULT_NAVIGATION_ITEMS : [];
    }
    return items.map((item) => ({
      id: item.id,
      label: item.label,
      href: item.href,
      location: item.location,
      order: item.order,
      isVisible: item.isVisible,
      isPrimaryCta: item.isPrimaryCta,
      openInNewTab: item.openInNewTab,
    }));
  } catch {
    return DEFAULT_NAVIGATION_ITEMS;
  }
}

export async function getPageData<T extends object>(
  slug: string,
  defaultSections: T
): Promise<{
  title: string;
  metaTitle: string;
  metaDescription: string;
  ogImageUrl: string;
  sections: T;
}> {
  const defPage = DEFAULT_PAGES_MAP[slug] ?? {
    title: slug,
    metaTitle: DEFAULT_WEBSITE_SETTINGS.seoTitle,
    metaDescription: DEFAULT_WEBSITE_SETTINGS.seoDescription,
    sections: defaultSections,
  };

  if (!isDatabaseConfigured()) {
    return {
      title: defPage.title,
      metaTitle: defPage.metaTitle,
      metaDescription: defPage.metaDescription,
      ogImageUrl: "",
      sections: defaultSections,
    };
  }

  try {
    const row = await prisma.pageContent.findUnique({ where: { slug } });
    if (!row) {
      return {
        title: defPage.title,
        metaTitle: defPage.metaTitle,
        metaDescription: defPage.metaDescription,
        ogImageUrl: "",
        sections: defaultSections,
      };
    }

    return {
      title: row.title || defPage.title,
      metaTitle: row.metaTitle || defPage.metaTitle,
      metaDescription: row.metaDescription || defPage.metaDescription,
      ogImageUrl: row.ogImageUrl || "",
      sections: mergeObject(defaultSections, row.sections),
    };
  } catch {
    return {
      title: defPage.title,
      metaTitle: defPage.metaTitle,
      metaDescription: defPage.metaDescription,
      ogImageUrl: "",
      sections: defaultSections,
    };
  }
}

export const getHomePageData = () =>
  getPageData<HomeSectionsContent>("home", DEFAULT_HOME_SECTIONS);
export const getAboutPageData = () =>
  getPageData<AboutPageSections>("about", DEFAULT_ABOUT_SECTIONS);
export const getDistributionPageData = () =>
  getPageData<DistributionPageSections>(
    "distribution",
    DEFAULT_DISTRIBUTION_SECTIONS
  );
export const getContactPageData = () =>
  getPageData<ContactPageSections>("contact", DEFAULT_CONTACT_SECTIONS);
export const getMusicPageData = () =>
  getPageData<CatalogPageSections>("music", DEFAULT_MUSIC_SECTIONS);
export const getArtistsPageData = () =>
  getPageData<CatalogPageSections>("artists", DEFAULT_ARTISTS_SECTIONS);
export const getSubmitPageData = () =>
  getPageData<CatalogPageSections>("submit", DEFAULT_SUBMIT_SECTIONS);

export interface PublicArtistDTO {
  id: string;
  name: string;
  slug: string;
  biography: string;
  photoUrl: string;
  genre: string;
  country: string;
  spotifyUrl: string;
  appleMusicUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  otherLinks: SocialLink[];
  featured: boolean;
  releaseCount?: number;
}

export interface PublicReleaseDTO {
  id: string;
  title: string;
  slug: string;
  releaseType: ReleaseType;
  releaseDate: Date;
  genre: string;
  description: string;
  coverArtworkUrl: string;
  catalogNumber: string;
  songwriterCredits: string;
  producerCredits: string;
  spotifyUrl: string;
  appleMusicUrl: string;
  youtubeUrl: string;
  otherStreamingLinks: StreamingLink[];
  tracklist: TrackItem[];
  featured: boolean;
  artist: {
    id: string;
    name: string;
    slug: string;
    photoUrl: string;
    genre: string;
  };
  collaborators: {
    artist: {
      id: string;
      name: string;
      slug: string;
    };
    role: string;
  }[];
}

export async function getPublishedReleases(filters?: {
  type?: string;
  genre?: string;
  artistSlug?: string;
  year?: string;
  query?: string;
  limit?: number;
}): Promise<PublicReleaseDTO[]> {
  if (!isDatabaseConfigured()) return [];

  try {
    const where: Record<string, unknown> = { published: true };

    if (
      filters?.type &&
      ["SINGLE", "EP", "ALBUM"].includes(filters.type.toUpperCase())
    ) {
      where.releaseType = filters.type.toUpperCase();
    }

    if (filters?.genre) {
      where.genre = { equals: filters.genre, mode: "insensitive" };
    }

    if (filters?.artistSlug) {
      where.OR = [
        { artist: { slug: filters.artistSlug, published: true } },
        {
          collaborators: {
            some: { artist: { slug: filters.artistSlug, published: true } },
          },
        },
      ];
    }

    if (filters?.year && /^\d{4}$/.test(filters.year)) {
      const yr = Number(filters.year);
      where.releaseDate = {
        gte: new Date(Date.UTC(yr, 0, 1)),
        lt: new Date(Date.UTC(yr + 1, 0, 1)),
      };
    }

    if (filters?.query?.trim()) {
      const q = filters.query.trim();
      const queryCondition = [
        { title: { contains: q, mode: "insensitive" } },
        { genre: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { artist: { name: { contains: q, mode: "insensitive" } } },
      ];
      if (where.OR) {
        where.AND = [{ OR: where.OR }, { OR: queryCondition }];
        delete where.OR;
      } else {
        where.OR = queryCondition;
      }
    }

    const rows = await prisma.release.findMany({
      where,
      include: {
        artist: {
          select: {
            id: true,
            name: true,
            slug: true,
            photoUrl: true,
            genre: true,
          },
        },
        collaborators: {
          where: { artist: { published: true } },
          include: {
            artist: {
              select: { id: true, name: true, slug: true },
            },
          },
        },
      },
      orderBy: [{ featured: "desc" }, { releaseDate: "desc" }],
      take: filters?.limit,
    });

    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      releaseType: r.releaseType,
      releaseDate: r.releaseDate,
      genre: r.genre,
      description: r.description,
      coverArtworkUrl: r.coverArtworkUrl,
      catalogNumber: r.catalogNumber,
      songwriterCredits: r.songwriterCredits,
      producerCredits: r.producerCredits,
      spotifyUrl: r.spotifyUrl,
      appleMusicUrl: r.appleMusicUrl,
      youtubeUrl: r.youtubeUrl,
      otherStreamingLinks: asArray<StreamingLink>(r.otherStreamingLinks, []),
      tracklist: asArray<TrackItem>(r.tracklist, []),
      featured: r.featured,
      artist: r.artist,
      collaborators: r.collaborators.map((c) => ({
        artist: c.artist,
        role: c.role,
      })),
    }));
  } catch {
    return [];
  }
}

export async function getPublishedReleaseFilterOptions(): Promise<{
  genres: string[];
  years: string[];
  artists: { name: string; slug: string }[];
}> {
  if (!isDatabaseConfigured()) {
    return { genres: [], years: [], artists: [] };
  }
  try {
    const releases = await prisma.release.findMany({
      where: { published: true },
      select: {
        genre: true,
        releaseDate: true,
        artist: { select: { name: true, slug: true, published: true } },
      },
      orderBy: { releaseDate: "desc" },
    });

    const genreSet = new Set<string>();
    const yearSet = new Set<string>();
    const artistMap = new Map<string, string>();

    for (const r of releases) {
      if (r.genre.trim()) genreSet.add(r.genre.trim());
      yearSet.add(String(r.releaseDate.getUTCFullYear()));
      if (r.artist.published) {
        artistMap.set(r.artist.slug, r.artist.name);
      }
    }

    return {
      genres: Array.from(genreSet).sort((a, b) => a.localeCompare(b)),
      years: Array.from(yearSet).sort((a, b) => b.localeCompare(a)),
      artists: Array.from(artistMap.entries())
        .map(([slug, name]) => ({ slug, name }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    };
  } catch {
    return { genres: [], years: [], artists: [] };
  }
}

export async function getPublishedReleaseBySlug(
  slug: string
): Promise<PublicReleaseDTO | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    const r = await prisma.release.findFirst({
      where: { slug, published: true },
      include: {
        artist: {
          select: {
            id: true,
            name: true,
            slug: true,
            photoUrl: true,
            genre: true,
          },
        },
        collaborators: {
          where: { artist: { published: true } },
          include: {
            artist: {
              select: { id: true, name: true, slug: true },
            },
          },
        },
      },
    });
    if (!r) return null;

    return {
      id: r.id,
      title: r.title,
      slug: r.slug,
      releaseType: r.releaseType,
      releaseDate: r.releaseDate,
      genre: r.genre,
      description: r.description,
      coverArtworkUrl: r.coverArtworkUrl,
      catalogNumber: r.catalogNumber,
      songwriterCredits: r.songwriterCredits,
      producerCredits: r.producerCredits,
      spotifyUrl: r.spotifyUrl,
      appleMusicUrl: r.appleMusicUrl,
      youtubeUrl: r.youtubeUrl,
      otherStreamingLinks: asArray<StreamingLink>(r.otherStreamingLinks, []),
      tracklist: asArray<TrackItem>(r.tracklist, []),
      featured: r.featured,
      artist: r.artist,
      collaborators: r.collaborators.map((c) => ({
        artist: c.artist,
        role: c.role,
      })),
    };
  } catch {
    return null;
  }
}

export async function getPublishedArtists(limit?: number): Promise<PublicArtistDTO[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    const rows = await prisma.artist.findMany({
      where: { published: true },
      include: {
        _count: {
          select: {
            releases: { where: { published: true } },
          },
        },
      },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
      take: limit,
    });

    return rows.map((a) => ({
      id: a.id,
      name: a.name,
      slug: a.slug,
      biography: a.biography,
      photoUrl: a.photoUrl,
      genre: a.genre,
      country: a.country,
      spotifyUrl: a.spotifyUrl,
      appleMusicUrl: a.appleMusicUrl,
      youtubeUrl: a.youtubeUrl,
      instagramUrl: a.instagramUrl,
      tiktokUrl: a.tiktokUrl,
      otherLinks: asArray<SocialLink>(a.otherLinks, []),
      featured: a.featured,
      releaseCount: a._count.releases,
    }));
  } catch {
    return [];
  }
}

export async function getPublishedArtistBySlug(slug: string): Promise<{
  artist: PublicArtistDTO;
  releases: PublicReleaseDTO[];
} | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    const a = await prisma.artist.findFirst({
      where: { slug, published: true },
    });
    if (!a) return null;

    const releases = await getPublishedReleases({ artistSlug: a.slug });

    return {
      artist: {
        id: a.id,
        name: a.name,
        slug: a.slug,
        biography: a.biography,
        photoUrl: a.photoUrl,
        genre: a.genre,
        country: a.country,
        spotifyUrl: a.spotifyUrl,
        appleMusicUrl: a.appleMusicUrl,
        youtubeUrl: a.youtubeUrl,
        instagramUrl: a.instagramUrl,
        tiktokUrl: a.tiktokUrl,
        otherLinks: asArray<SocialLink>(a.otherLinks, []),
        featured: a.featured,
        releaseCount: releases.length,
      },
      releases,
    };
  } catch {
    return null;
  }
}
