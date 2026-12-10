import type { Metadata } from "next";
import Link from "next/link";
import PublicShell from "@/components/PublicShell";
import { getWebsiteSettings } from "@/lib/site-data";
import { getRequestLocale } from "@/lib/locale";
import { getMessages } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const t = getMessages(locale);
  return {
    title: t.privacy.title,
    description: t.privacy.s1BodyPre,
    alternates: { canonical: "/privacy" },
  };
}

export default async function PrivacyPage() {
  const locale = await getRequestLocale();
  const t = getMessages(locale);
  const settings = await getWebsiteSettings(locale);

  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 lg:py-20">
        <p className="timecode text-xs uppercase text-accent">
          {t.privacy.label}
        </p>
        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-foreground">
          {t.privacy.title}
        </h1>

        <div className="mt-8 space-y-8 border-t border-border pt-8 text-[15px] leading-relaxed text-secondary">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              {t.privacy.s1Title}
            </h2>
            <p className="mt-2">
              {t.privacy.s1BodyPre}{" "}
              <Link href="/submit" className="underline">
                /submit
              </Link>{" "}
              {t.privacy.s1BodyPost} ({settings.siteName}).
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              {t.privacy.s2Title}
            </h2>
            <p className="mt-2">{t.privacy.s2Body}</p>
          </div>

          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              {t.privacy.s3Title}
            </h2>
            <p className="mt-2">
              {t.privacy.s3Body}{" "}
              <a
                href={`mailto:${settings.contactEmail}`}
                className="font-medium text-foreground underline"
              >
                {settings.contactEmail}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
