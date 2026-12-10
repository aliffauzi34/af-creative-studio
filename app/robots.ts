import type { MetadataRoute } from "next";
import { getWebsiteSettings } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getWebsiteSettings();
  const baseUrl = (
    settings.canonicalBaseUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.afcreative.my.id"
  ).replace(/\/+$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/admin/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
