import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { getCurrentAdmin, hasAnyAdminUser } from "@/lib/auth";
import { getWebsiteSettings } from "@/lib/site-data";
import { isDatabaseConfigured } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isDatabaseConfigured()) {
    redirect("/admin/login");
  }

  const admin = await getCurrentAdmin();
  if (!admin) {
    const hasUsers = await hasAnyAdminUser();
    if (!hasUsers) {
      redirect("/admin/setup");
    }
    redirect("/admin/login");
  }

  const settings = await getWebsiteSettings();

  return (
    <AdminShell
      user={admin.user}
      siteName={settings.siteName}
      lightLogoUrl={settings.lightLogoUrl}
    >
      {children}
    </AdminShell>
  );
}
