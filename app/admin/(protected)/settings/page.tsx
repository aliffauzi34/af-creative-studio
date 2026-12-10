import WebsiteSettingsForm from "@/components/admin/WebsiteSettingsForm";
import { getWebsiteSettings } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getWebsiteSettings();
  return <WebsiteSettingsForm initialSettings={settings} />;
}
