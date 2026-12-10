import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import { getCurrentAdmin, hasAnyAdminUser } from "@/lib/auth";
import { getWebsiteSettings } from "@/lib/site-data";
import { isDatabaseConfigured } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const dbConfigured = isDatabaseConfigured();
  if (dbConfigured) {
    const admin = await getCurrentAdmin();
    if (admin) {
      redirect("/admin");
    }
  }

  const [settings, hasAdmins] = await Promise.all([
    getWebsiteSettings(),
    dbConfigured ? hasAnyAdminUser() : Promise.resolve(false),
  ]);

  return (
    <AdminLoginForm
      siteName={settings.siteName}
      logoUrl={settings.darkLogoUrl || settings.primaryLogoUrl}
      dbConfigured={dbConfigured}
      setupRequired={dbConfigured && !hasAdmins}
    />
  );
}
