import type { Metadata } from "next";
import { Archivo, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getWebsiteSettings } from "@/lib/site-data";
import { getRequestLocale } from "@/lib/locale";
import { sanitizeHexColor } from "@/lib/slug";

export const dynamic = "force-dynamic";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const monoEditor = JetBrains_Mono({
  variable: "--font-mono-editor",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

function resolveMetadataBase(rawUrl: string): URL {
  try {
    return new URL(rawUrl);
  } catch {
    return new URL("https://www.afcreative.my.id");
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const settings = await getWebsiteSettings(locale);
  const baseUrl = resolveMetadataBase(
    settings.canonicalBaseUrl || "https://www.afcreative.my.id"
  );
  const favicon = settings.faviconUrl || "/favicon.ico";

  return {
    metadataBase: baseUrl,
    title: {
      default: settings.seoTitle,
      template: `%s — ${settings.siteName}`,
    },
    description: settings.seoDescription,
    keywords: settings.seoKeywords
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean),
    icons: {
      icon: favicon,
      shortcut: favicon,
      apple: settings.primaryLogoUrl || "/logo.png",
    },
    openGraph: {
      title: settings.seoTitle,
      description: settings.seoDescription,
      url: baseUrl.toString(),
      siteName: settings.siteName,
      locale: locale === "id" ? "id_ID" : "en_US",
      type: "website",
      images: settings.ogImageUrl ? [{ url: settings.ogImageUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seoTitle,
      description: settings.seoDescription,
      images: settings.ogImageUrl ? [settings.ogImageUrl] : undefined,
    },
    alternates: {
      canonical: "/",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getRequestLocale();
  const settings = await getWebsiteSettings(locale);
  const primary = sanitizeHexColor(settings.primaryColor, "#172444");
  const accent = sanitizeHexColor(settings.accentColor, "#E8B93F");
  const background = sanitizeHexColor(settings.backgroundColor, "#FFFFFF");

  const themeStyle = {
    "--primary": primary,
    "--foreground": primary,
    "--accent": accent,
    "--background": background,
  } as React.CSSProperties;

  return (
    <html
      lang={locale}
      style={themeStyle}
      className={`${archivo.variable} ${inter.variable} ${monoEditor.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
