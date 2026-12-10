import { redirect } from "next/navigation";
import AdminSetupForm from "@/components/admin/AdminSetupForm";
import { hasAnyAdminUser } from "@/lib/auth";
import { getWebsiteSettings } from "@/lib/site-data";
import { isDatabaseConfigured } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminSetupPage() {
  if (!isDatabaseConfigured()) {
    redirect("/admin/login");
  }

  const exists = await hasAnyAdminUser();
  if (exists) {
    redirect("/admin/login");
  }

  const settings = await getWebsiteSettings();
  const tokenRequired = Boolean(process.env.ADMIN_SETUP_TOKEN?.trim());

  return (
    <AdminSetupForm
      siteName={settings.siteName}
      logoUrl={settings.darkLogoUrl || settings.primaryLogoUrl}
      tokenRequired={tokenRequired}
    />
  );
}
