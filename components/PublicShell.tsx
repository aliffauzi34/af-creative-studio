import ScrollProgress from "@/components/ScrollProgress";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getHeaderNavigation, getWebsiteSettings } from "@/lib/site-data";

export default async function PublicShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, navItems] = await Promise.all([
    getWebsiteSettings(),
    getHeaderNavigation(),
  ]);

  return (
    <>
      <ScrollProgress />
      <Header settings={settings} navItems={navItems} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
    </>
  );
}
