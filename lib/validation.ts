import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return true;
      try {
        const u = new URL(val);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid HTTP/HTTPS URL or relative path" }
  );

const optionalHttpUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid URL starting with http:// or https://" }
  );

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Must be a 6-digit hex color (e.g. #172444)");

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(200),
  password: z.string().min(1, "Password is required").max(200),
});

export const setupAdminSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().email("Enter a valid email address").max(200),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters")
    .max(200),
  setupToken: z.string().trim().optional().default(""),
});

export const createAdminUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  password: z.string().min(10, "Password must be at least 10 characters").max(200),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "EDITOR"]),
});

export const updateAdminUserSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "EDITOR"]).optional(),
  isActive: z.boolean().optional(),
  newPassword: z.string().min(10).max(200).optional(),
});

export const websiteSettingsSchema = z.object({
  siteName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(200),
  description: z.string().trim().min(10).max(2000),
  primaryLogoUrl: optionalUrl,
  darkLogoUrl: optionalUrl,
  lightLogoUrl: optionalUrl,
  faviconUrl: optionalUrl,
  ogImageUrl: optionalUrl,
  heroLabel: z.string().trim().min(2).max(120),
  heroTitle: z.string().trim().min(2).max(300),
  heroDescription: z.string().trim().min(10).max(1000),
  heroArtworkUrl: optionalUrl,
  heroPrimaryCtaLabel: z.string().trim().min(1).max(80),
  heroPrimaryCtaHref: z.string().trim().min(1).max(300),
  heroSecondaryCtaLabel: z.string().trim().min(1).max(80),
  heroSecondaryCtaHref: z.string().trim().min(1).max(300),
  primaryColor: hexColorSchema,
  accentColor: hexColorSchema,
  backgroundColor: hexColorSchema,
  contactEmail: z.string().trim().email().max(200),
  businessPhone: z.string().trim().max(60),
  location: z.string().trim().max(200),
  instagramUrl: optionalHttpUrl,
  youtubeUrl: optionalHttpUrl,
  tiktokUrl: optionalHttpUrl,
  spotifyUrl: optionalHttpUrl,
  otherSocialLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        url: optionalHttpUrl.refine((v) => v.length > 0, "URL required"),
      })
    )
    .max(12),
  footerDescription: z.string().trim().min(5).max(1000),
  footerCopyright: z.string().trim().min(2).max(240),
  footerLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        href: z.string().trim().min(1).max(300),
        openInNewTab: z.boolean().optional().default(false),
      })
    )
    .max(20),
  seoTitle: z.string().trim().min(2).max(160),
  seoDescription: z.string().trim().min(10).max(500),
  seoKeywords: z.string().trim().max(500),
  canonicalBaseUrl: optionalHttpUrl,
  translations: z
    .object({
      id: z
        .object({
          tagline: z.string().trim().max(200).optional(),
          description: z.string().trim().max(2000).optional(),
          heroLabel: z.string().trim().max(120).optional(),
          heroTitle: z.string().trim().max(300).optional(),
          heroDescription: z.string().trim().max(1000).optional(),
          heroPrimaryCtaLabel: z.string().trim().max(80).optional(),
          heroSecondaryCtaLabel: z.string().trim().max(80).optional(),
          footerDescription: z.string().trim().max(1000).optional(),
          footerCopyright: z.string().trim().max(240).optional(),
          seoTitle: z.string().trim().max(160).optional(),
          seoDescription: z.string().trim().max(500).optional(),
        })
        .optional(),
    })
    .optional(),
});

export const navigationItemSchema = z.object({
  label: z.string().trim().min(1).max(60),
  labelId: z.string().trim().max(60).optional().default(""),
  href: z.string().trim().min(1).max(300),
  location: z.enum(["HEADER", "FOOTER"]).default("HEADER"),
  order: z.coerce.number().int().min(0).max(1000).default(0),
  isVisible: z.boolean().default(true),
  isPrimaryCta: z.boolean().default(false),
  openInNewTab: z.boolean().default(false),
});

export const artistSchema = z.object({
  name: z.string().trim().min(1, "Artist name is required").max(150),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens"),
  biography: z.string().trim().max(8000).default(""),
  photoUrl: optionalUrl.default(""),
  genre: z.string().trim().max(120).default(""),
  country: z.string().trim().max(120).default(""),
  spotifyUrl: optionalHttpUrl.default(""),
  appleMusicUrl: optionalHttpUrl.default(""),
  youtubeUrl: optionalHttpUrl.default(""),
  instagramUrl: optionalHttpUrl.default(""),
  tiktokUrl: optionalHttpUrl.default(""),
  otherLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        url: optionalHttpUrl.refine((v) => v.length > 0, "URL is required"),
      })
    )
    .max(12)
    .default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(10000).default(0),
  translations: z
    .object({
      id: z
        .object({
          biography: z.string().trim().max(8000).optional(),
          genre: z.string().trim().max(120).optional(),
          country: z.string().trim().max(120).optional(),
        })
        .optional(),
    })
    .optional(),
});

export const releaseSchema = z.object({
  title: z.string().trim().min(1, "Release title is required").max(200),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens"),
  artistId: z.string().trim().min(1, "Primary artist is required"),
  collaboratorIds: z.array(z.string().trim().min(1)).max(15).optional().default([]),
  releaseType: z.enum(["SINGLE", "EP", "ALBUM"]),
  releaseDate: z.string().trim().min(1, "Release date is required"),
  genre: z.string().trim().min(1, "Genre is required").max(120),
  description: z.string().trim().max(8000).default(""),
  coverArtworkUrl: optionalUrl.default(""),
  catalogNumber: z.string().trim().max(60).default(""),
  songwriterCredits: z.string().trim().max(2000).default(""),
  producerCredits: z.string().trim().max(2000).default(""),
  spotifyUrl: optionalHttpUrl.default(""),
  appleMusicUrl: optionalHttpUrl.default(""),
  youtubeUrl: optionalHttpUrl.default(""),
  otherStreamingLinks: z
    .array(
      z.object({
        platform: z.string().trim().min(1).max(60),
        url: optionalHttpUrl.refine((v) => v.length > 0, "URL is required"),
      })
    )
    .max(12)
    .default([]),
  tracklist: z
    .array(
      z.object({
        number: z.coerce.number().int().min(1).max(200),
        title: z.string().trim().min(1).max(200),
        duration: z.string().trim().max(20).optional().default(""),
      })
    )
    .max(100)
    .default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  translations: z
    .object({
      id: z
        .object({
          description: z.string().trim().max(8000).optional(),
          genre: z.string().trim().max(120).optional(),
        })
        .optional(),
    })
    .optional(),
});

export const uploadedFileReceiptSchema = z.object({
  storageKey: z.string().trim().min(1).max(400),
  fileName: z.string().trim().min(1).max(260),
  fileSize: z.number().int().positive(),
  mimeType: z.string().trim().min(1).max(160),
  resourceType: z.enum(["image", "video", "raw"]),
  provider: z.enum(["cloudinary", "local"]),
  version: z.union([z.string(), z.number()]).optional(),
  signature: z.string().trim().optional(),
});

export const musicSubmissionSchema = z.object({
  artistName: z.string().trim().min(1, "Artist name is required").max(150),
  legalName: z.string().trim().max(150).optional().default(""),
  email: z.string().trim().email("Valid email address is required").max(200),
  country: z.string().trim().min(2, "Country is required").max(120),
  phone: z.string().trim().max(60).optional().default(""),
  socialLinks: z.string().trim().max(2000).optional().default(""),
  songTitle: z.string().trim().min(1, "Song or release title is required").max(200),
  releaseType: z.enum(["SINGLE", "EP", "ALBUM"]),
  genre: z.string().trim().min(1, "Genre is required").max(120),
  language: z.string().trim().min(1, "Language is required").max(80),
  preferredReleaseDate: z.string().trim().optional().default(""),
  songwriterInfo: z.string().trim().min(2, "Songwriter information is required").max(2000),
  producerInfo: z.string().trim().min(2, "Producer information is required").max(2000),
  copyrightOwnership: z
    .string()
    .trim()
    .min(2, "Copyright ownership details are required")
    .max(2000),
  previouslyReleased: z.boolean(),
  existingStreamingLinks: z.string().trim().max(2000).optional().default(""),
  audioFile: uploadedFileReceiptSchema,
  artworkFile: uploadedFileReceiptSchema,
  documentFile: uploadedFileReceiptSchema.nullable().optional(),
  rightsConfirmed: z
    .boolean()
    .refine((v) => v === true, "You must confirm rights and authorization"),
  privacyAccepted: z
    .boolean()
    .refine((v) => v === true, "You must accept the privacy notice"),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().email("Enter a valid email address").max(200),
  subject: z.string().trim().min(2, "Subject is required").max(200),
  category: z
    .enum([
      "General",
      "Artist Inquiry",
      "Distribution Partnership",
      "Press & Licensing",
      "Rights & Clearance",
    ])
    .default("General"),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(5000),
});

export const submissionUpdateSchema = z.object({
  status: z.enum(["PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED", "RELEASED"]).optional(),
  comment: z.string().trim().max(2000).optional().default(""),
  note: z.string().trim().max(4000).optional(),
});

export const pageContentUpdateSchema = z.object({
  title: z.string().trim().min(1).max(160),
  metaTitle: z.string().trim().max(180).default(""),
  metaDescription: z.string().trim().max(500).default(""),
  ogImageUrl: optionalUrl.default(""),
  sections: z.record(z.string(), z.unknown()),
  translations: z.record(z.string(), z.unknown()).optional(),
});
