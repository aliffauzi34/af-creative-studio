import type { ReleaseType } from "@prisma/client";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/i18n";
import {
  DEFAULT_ABOUT_SECTIONS,
  DEFAULT_ARTISTS_SECTIONS,
  DEFAULT_CONTACT_SECTIONS,
  DEFAULT_DISTRIBUTION_SECTIONS,
  DEFAULT_HOME_SECTIONS,
  DEFAULT_MUSIC_SECTIONS,
  DEFAULT_NAV_LABELS_ID,
  DEFAULT_NAVIGATION_ITEMS,
  DEFAULT_PAGES_MAP,
  DEFAULT_PAGES_MAP_ID,
  DEFAULT_SUBMIT_SECTIONS,
  DEFAULT_WEBSITE_SETTINGS,
  DEFAULT_WEBSITE_SETTINGS_ID,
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
  type WebsiteSettingsIdTranslation,
} from "@/lib/defaults";

function asArray<T>(val: unknown, fallback: T[]): T[] {
  return Array.isArray(val) ? (val as T[]) : fallback;
}

function asRecord(val: unknown): Record<string, unknown> {
  return val && typeof val === "object" && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function mergeObject<T extends object>(defaults: T, raw: unknown): T {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return defaults;
  }
  return { ...defaults, ...(raw as Partial<T>) };
}

function pickLocalizedString(
  enValue: string,
  enDefault: string,
  idOverride: unknown,
  idDefault?: string
): string {
  if (typeof idOverride === "string" && idOverride.trim().length > 0) {
    return idOverride;
  }
  if (idDefault !== undefined && enValue.trim() === enDefault.trim()) {
    return idDefault;
  }
  return enValue;
}

function resolveLocalizedSections<T extends Record<string, unknown>>(
  enSections: T,
  enDefaultSections: T,
  idOverrideSections: Record<string, unknown>,
  idDefaultSections: T
): T {
  const out: Record<string, unknown> = { ...enSections };
  for (const key of Object.keys(enDefaultSections)) {
    const ov = idOverrideSections[key];
    const enVal = enSections[key];
    const enDef = enDefaultSections[key];
    const idDef = idDefaultSections[key];

    if (typeof ov === "string" && ov.trim().length > 0) {
      out[key] = ov;
    } else if (Array.isArray(ov) && ov.length > 0) {
      out[key] = ov;
    } else if (
      typeof enVal === "string" &&
      typeof enDef === "string" &&
      typeof idDef === "string" &&
      enVal.trim() === enDef.trim()
    ) {
      out[key] = idDef;
    } else if (
      Array.isArray(enVal) &&
      Array.isArray(enDef) &&
      Array.isArray(idDef) &&
      JSON.stringify(enVal) === JSON.stringify(enDef)
    ) {
      out[key] = idDef;
    }
  }
  return out as T;
}

export async function getWebsiteSettings(
  locale: Locale = "en"
): Promise<WebsiteSettingsData> {
  let base: WebsiteSettingsData = {
    ...DEFAULT_WEBSITE_SETTINGS,
    translations: { id: {} },
  };

  if (isDatabaseConfigured()) {
    try {
      const row = await prisma.websiteSettings.findUnique({
        where: { id: "default" },
      });
      if (row) {
        const rawTranslations = asRecord(row.translations);
        const idTrans = asRecord(
          rawTranslations.id
        ) as WebsiteSettingsIdTranslation;
        base = {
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
          canonicalBaseUrl:
            row.canonicalBaseUrl || "https://www.afcreative.my.id",
          translations: { id: idTrans },
        };
      }
    } catch {
      // fall back cleanly to defaults
    }
  }

  if (locale !== "id") {
    return base;
  }

  const idT = base.translations?.id || {};
  return {
    ...base,
    tagline: pickLocalizedString(
      base.tagline,
      DEFAULT_WEBSITE_SETTINGS.tagline,
      idT.tagline,
      DEFAULT_WEBSITE_SETTINGS_ID.tagline
    ),
    description: pickLocalizedString(
      base.description,
      DEFAULT_WEBSITE_SETTINGS.description,
      idT.description,
      DEFAULT_WEBSITE_SETTINGS_ID.description
    ),
    heroLabel: pickLocalizedString(
      base.heroLabel,
      DEFAULT_WEBSITE_SETTINGS.heroLabel,
      idT.heroLabel,
      DEFAULT_WEBSITE_SETTINGS_ID.heroLabel
    ),
    heroTitle: pickLocalizedString(
      base.heroTitle,
      DEFAULT_WEBSITE_SETTINGS.heroTitle,
      idT.heroTitle,
      DEFAULT_WEBSITE_SETTINGS_ID.heroTitle
    ),
    heroDescription: pickLocalizedString(
      base.heroDescription,
      DEFAULT_WEBSITE_SETTINGS.heroDescription,
      idT.heroDescription,
      DEFAULT_WEBSITE_SETTINGS_ID.heroDescription
    ),
    heroPrimaryCtaLabel: pickLocalizedString(
      base.heroPrimaryCtaLabel,
      DEFAULT_WEBSITE_SETTINGS.heroPrimaryCtaLabel,
      idT.heroPrimaryCtaLabel,
      DEFAULT_WEBSITE_SETTINGS_ID.heroPrimaryCtaLabel
    ),
    heroSecondaryCtaLabel: pickLocalizedString(
      base.heroSecondaryCtaLabel,
      DEFAULT_WEBSITE_SETTINGS.heroSecondaryCtaLabel,
      idT.heroSecondaryCtaLabel,
      DEFAULT_WEBSITE_SETTINGS_ID.heroSecondaryCtaLabel
    ),
    footerDescription: pickLocalizedString(
      base.footerDescription,
      DEFAULT_WEBSITE_SETTINGS.footerDescription,
      idT.footerDescription,
      DEFAULT_WEBSITE_SETTINGS_ID.footerDescription
    ),
    footerCopyright: pickLocalizedString(
      base.footerCopyright,
      DEFAULT_WEBSITE_SETTINGS.footerCopyright,
      idT.footerCopyright,
      DEFAULT_WEBSITE_SETTINGS_ID.footerCopyright
    ),
    footerLinks: base.footerLinks.map((link) => ({
      ...link,
      label:
        DEFAULT_NAV_LABELS_ID[link.href] ||
        DEFAULT_NAV_LABELS_ID[link.label] ||
        link.label,
    })),
    seoTitle: pickLocalizedString(
      base.seoTitle,
      DEFAULT_WEBSITE_SETTINGS.seoTitle,
      idT.seoTitle,
      DEFAULT_WEBSITE_SETTINGS_ID.seoTitle
    ),
    seoDescription: pickLocalizedString(
      base.seoDescription,
      DEFAULT_WEBSITE_SETTINGS.seoDescription,
      idT.seoDescription,
      DEFAULT_WEBSITE_SETTINGS_ID.seoDescription
    ),
  };
}

export async function getHeaderNavigation(
  locale: Locale = "en"
): Promise<NavigationItemData[]> {
  let items: NavigationItemData[] = DEFAULT_NAVIGATION_ITEMS;

  if (isDatabaseConfigured()) {
    try {
      const dbItems = await prisma.navigationItem.findMany({
        where: { location: "HEADER", isVisible: true },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      });
      if (dbItems.length > 0) {
        items = dbItems.map((item) => ({
          id: item.id,
          label: item.label,
          labelId: item.labelId,
          href: item.href,
          location: item.location,
          order: item.order,
          isVisible: item.isVisible,
          isPrimaryCta: item.isPrimaryCta,
          openInNewTab: item.openInNewTab,
        }));
      } else {
        const total = await prisma.navigationItem.count();
        items = total === 0 ? DEFAULT_NAVIGATION_ITEMS : [];
      }
    } catch {
      items = DEFAULT_NAVIGATION_ITEMS;
    }
  }

  if (locale !== "id") return items;

  return items.map((item) => ({
    ...item,
    label:
      item.labelId?.trim() ||
      DEFAULT_NAV_LABELS_ID[item.href] ||
      DEFAULT_NAV_LABELS_ID[item.label] ||
      item.label,
  }));
}

export async function getPageData<T extends object>(
  slug: string,
  defaultSections: T,
  locale: Locale = "en"
): Promise<{
  title: string;
  metaTitle: string;
  metaDescription: string;
  ogImageUrl: string;
  sections: T;
  translations?: {
    id?: {
      title?: string;
      metaTitle?: string;
      metaDescription?: string;
      sections?: Record<string, unknown>;
    };
  };
}> {
  const defEn = DEFAULT_PAGES_MAP[slug] ?? {
    title: slug,
    metaTitle: DEFAULT_WEBSITE_SETTINGS.seoTitle,
    metaDescription: DEFAULT_WEBSITE_SETTINGS.seoDescription,
    sections: defaultSections,
  };
  const defId = DEFAULT_PAGES_MAP_ID[slug] ?? defEn;

  let base = {
    title: defEn.title,
    metaTitle: defEn.metaTitle,
    metaDescription: defEn.metaDescription,
    ogImageUrl: "",
    sections: defaultSections,
    translations: {
      id: {} as {
        title?: string;
        metaTitle?: string;
        metaDescription?: string;
        sections?: Record<string, unknown>;
      },
    },
  };

  if (isDatabaseConfigured()) {
    try {
      const row = await prisma.pageContent.findUnique({ where: { slug } });
      if (row) {
        const rawT = asRecord(row.translations);
        const idT = asRecord(rawT.id);
        base = {
          title: row.title || defEn.title,
          metaTitle: row.metaTitle || defEn.metaTitle,
          metaDescription: row.metaDescription || defEn.metaDescription,
          ogImageUrl: row.ogImageUrl || "",
          sections: mergeObject(defaultSections, row.sections),
          translations: {
            id: {
              title: typeof idT.title === "string" ? idT.title : "",
              metaTitle:
                typeof idT.metaTitle === "string" ? idT.metaTitle : "",
              metaDescription:
                typeof idT.metaDescription === "string"
                  ? idT.metaDescription
                  : "",
              sections: asRecord(idT.sections),
            },
          },
        };
      }
    } catch {
      // use defaults
    }
  }

  if (locale !== "id") {
    return base;
  }

  const idT = base.translations?.id || {};
  const idSections = resolveLocalizedSections(
    base.sections as unknown as Record<string, unknown>,
    defEn.sections as unknown as Record<string, unknown>,
    idT.sections || {},
    defId.sections as unknown as Record<string, unknown>
  ) as unknown as T;

  return {
    ...base,
    title: pickLocalizedString(base.title, defEn.title, idT.title, defId.title),
    metaTitle: pickLocalizedString(
      base.metaTitle,
      defEn.metaTitle,
      idT.metaTitle,
      defId.metaTitle
    ),
    metaDescription: pickLocalizedString(
      base.metaDescription,
      defEn.metaDescription,
      idT.metaDescription,
      defId.metaDescription
    ),
    sections: idSections,
  };
}

export const getHomePageData = (locale: Locale = "en") =>
  getPageData<HomeSectionsContent>("home", DEFAULT_HOME_SECTIONS, locale);
export const getAboutPageData = (locale: Locale = "en") =>
  getPageData<AboutPageSections>("about", DEFAULT_ABOUT_SECTIONS, locale);
export const getDistributionPageData = (locale: Locale = "en") =>
  getPageData<DistributionPageSections>(
    "distribution",
    DEFAULT_DISTRIBUTION_SECTIONS,
    locale
  );
export const getContactPageData = (locale: Locale = "en") =>
  getPageData<ContactPageSections>("contact", DEFAULT_CONTACT_SECTIONS, locale);
export const getMusicPageData = (locale: Locale = "en") =>
  getPageData<CatalogPageSections>("music", DEFAULT_MUSIC_SECTIONS, locale);
export const getArtistsPageData = (locale: Locale = "en") =>
  getPageData<CatalogPageSections>("artists", DEFAULT_ARTISTS_SECTIONS, locale);
export const getSubmitPageData = (locale: Locale = "en") =>
  getPageData<CatalogPageSections>("submit", DEFAULT_SUBMIT_SECTIONS, locale);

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

function resolveReleaseLocaleFields(
  r: {
    description: string;
    genre: string;
    translations: unknown;
  },
  locale: Locale
) {
  if (locale !== "id") {
    return { description: r.description, genre: r.genre };
  }
  const idT = asRecord(asRecord(r.translations).id);
  return {
    description:
      typeof idT.description === "string" && idT.description.trim()
        ? idT.description
        : r.description,
    genre:
      typeof idT.genre === "string" && idT.genre.trim() ? idT.genre : r.genre,
  };
}

function resolveArtistLocaleFields(
  a: {
    biography: string;
    genre: string;
    country: string;
    translations: unknown;
  },
  locale: Locale
) {
  if (locale !== "id") {
    return { biography: a.biography, genre: a.genre, country: a.country };
  }
  const idT = asRecord(asRecord(a.translations).id);
  return {
    biography:
      typeof idT.biography === "string" && idT.biography.trim()
        ? idT.biography
        : a.biography,
    genre:
      typeof idT.genre === "string" && idT.genre.trim() ? idT.genre : a.genre,
    country:
      typeof idT.country === "string" && idT.country.trim()
        ? idT.country
        : a.country,
  };
}

export async function getPublishedReleases(filters?: {
  type?: string;
  genre?: string;
  artistSlug?: string;
  year?: string;
  query?: string;
  limit?: number;
  locale?: Locale;
}): Promise<PublicReleaseDTO[]> {
  if (!isDatabaseConfigured()) return [];
  const locale = filters?.locale ?? "en";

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

    return rows.map((r) => {
      const loc = resolveReleaseLocaleFields(r, locale);
      return {
        id: r.id,
        title: r.title,
        slug: r.slug,
        releaseType: r.releaseType,
        releaseDate: r.releaseDate,
        genre: loc.genre,
        description: loc.description,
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
    });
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
  slug: string,
  locale: Locale = "en"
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

    const loc = resolveReleaseLocaleFields(r, locale);
    return {
      id: r.id,
      title: r.title,
      slug: r.slug,
      releaseType: r.releaseType,
      releaseDate: r.releaseDate,
      genre: loc.genre,
      description: loc.description,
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

export async function getPublishedArtists(
  limit?: number,
  locale: Locale = "en"
): Promise<PublicArtistDTO[]> {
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

    return rows.map((a) => {
      const loc = resolveArtistLocaleFields(a, locale);
      return {
        id: a.id,
        name: a.name,
        slug: a.slug,
        biography: loc.biography,
        photoUrl: a.photoUrl,
        genre: loc.genre,
        country: loc.country,
        spotifyUrl: a.spotifyUrl,
        appleMusicUrl: a.appleMusicUrl,
        youtubeUrl: a.youtubeUrl,
        instagramUrl: a.instagramUrl,
        tiktokUrl: a.tiktokUrl,
        otherLinks: asArray<SocialLink>(a.otherLinks, []),
        featured: a.featured,
        releaseCount: a._count.releases,
      };
    });
  } catch {
    return [];
  }
}

export async function getPublishedArtistBySlug(
  slug: string,
  locale: Locale = "en"
): Promise<{
  artist: PublicArtistDTO;
  releases: PublicReleaseDTO[];
} | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    const a = await prisma.artist.findFirst({
      where: { slug, published: true },
    });
    if (!a) return null;

    const releases = await getPublishedReleases({
      artistSlug: a.slug,
      locale,
    });
    const loc = resolveArtistLocaleFields(a, locale);

    return {
      artist: {
        id: a.id,
        name: a.name,
        slug: a.slug,
        biography: loc.biography,
        photoUrl: a.photoUrl,
        genre: loc.genre,
        country: loc.country,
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
