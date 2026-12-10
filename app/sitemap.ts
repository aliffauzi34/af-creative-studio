import type { MetadataRoute } from "next";
import {
  getPublishedArtists,
  getPublishedReleases,
  getWebsiteSettings,
} from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, releases, artists] = await Promise.all([
    getWebsiteSettings(),
    getPublishedReleases(),
    getPublishedArtists(),
  ]);

  const baseUrl = (
    settings.canonicalBaseUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.afcreative.my.id"
  ).replace(/\/+$/, "");

  const staticRoutes = [
    "/",
    "/music",
    "/artists",
    "/distribution",
    "/submit",
    "/about",
    "/contact",
    "/privacy",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "/" ? 1.0 : 0.8,
  }));

  const releaseRoutes = releases.map((release) => ({
    url: `${baseUrl}/music/${release.slug}`,
    lastModified: new Date(release.releaseDate),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const artistRoutes = artists.map((artist) => ({
    url: `${baseUrl}/artists/${artist.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...releaseRoutes, ...artistRoutes];
}
