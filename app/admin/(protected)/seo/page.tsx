import SeoSettingsForm, { type PageSeoItem } from "@/components/admin/SeoSettingsForm";
import { DEFAULT_PAGES_MAP } from "@/lib/defaults";
import { prisma } from "@/lib/prisma";
import { getWebsiteSettings } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  const [settings, dbPages] = await Promise.all([
    getWebsiteSettings(),
    prisma.pageContent.findMany(),
  ]);

  const dbMap = new Map(dbPages.map((p) => [p.slug, p]));
  const pages: PageSeoItem[] = Object.entries(DEFAULT_PAGES_MAP).map(
    ([slug, def]) => {
      const existing = dbMap.get(slug);
      return {
        slug,
        title: existing?.title || def.title,
        metaTitle: existing?.metaTitle || def.metaTitle,
        metaDescription: existing?.metaDescription || def.metaDescription,
        ogImageUrl: existing?.ogImageUrl || "",
        sections: (existing?.sections as Record<string, unknown>) ||
          (def.sections as Record<string, unknown>),
      };
    }
  );

  return <SeoSettingsForm initialSettings={settings} initialPages={pages} />;
}
