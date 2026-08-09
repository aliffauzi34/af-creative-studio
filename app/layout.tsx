import type { Metadata } from "next";
import { Archivo, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/data";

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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "AF Creative Studio — Video Editing untuk Konten Faceless",
  description:
    "AF Creative Studio bantu creator ubah raw footage jadi konten short-form & long-form yang rapi, ritmis, dan enak ditonton. Spesialis konten faceless, terbuka buat semua jenis konten.",
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    title: "AF Creative Studio — Video Editing untuk Konten Faceless",
    description:
      "Portofolio & jasa video editing — short-form dan long-form, spesialis konten faceless.",
    url: SITE_URL,
    siteName: "AF Creative Studio",
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${archivo.variable} ${inter.variable} ${monoEditor.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-navy">
        {children}
      </body>
    </html>
  );
}
