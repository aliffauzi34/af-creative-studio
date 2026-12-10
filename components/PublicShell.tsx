import ScrollProgress from "@/components/ScrollProgress";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getHeaderNavigation, getWebsiteSettings } from "@/lib/site-data";
import { getRequestLocale } from "@/lib/locale";

export default async function PublicShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getRequestLocale();
  const [settings, navItems] = await Promise.all([
    getWebsiteSettings(locale),
    getHeaderNavigation(locale),
  ]);

  return (
    <>
      <ScrollProgress />
      <Header settings={settings} navItems={navItems} locale={locale} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} locale={locale} />
    </>
  );
}
