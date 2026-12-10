import HomepageEditorForm from "@/components/admin/HomepageEditorForm";
import { getHomePageData, getWebsiteSettings } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function AdminHomepageEditorPage() {
  const [settings, homePage] = await Promise.all([
    getWebsiteSettings(),
    getHomePageData(),
  ]);

  return (
    <HomepageEditorForm initialSettings={settings} initialPage={homePage} />
  );
}
