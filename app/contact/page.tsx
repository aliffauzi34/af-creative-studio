import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import PublicShell from "@/components/PublicShell";
import ContactForm from "@/components/ContactForm";
import { getContactPageData, getWebsiteSettings } from "@/lib/site-data";
import { getRequestLocale } from "@/lib/locale";
import { getMessages } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const page = await getContactPageData(locale);
  return {
    title: page.metaTitle || "Contact",
    description: page.metaDescription,
    alternates: { canonical: "/contact" },
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      url: "/contact",
    },
  };
}

export default async function ContactPage() {
  const locale = await getRequestLocale();
  const t = getMessages(locale);

  const [page, settings] = await Promise.all([
    getContactPageData(locale),
    getWebsiteSettings(locale),
  ]);

  const s = page.sections;
  const headingLines = s.heading.split("\n");

  const socialItems = [
    settings.instagramUrl
      ? { label: "Instagram", url: settings.instagramUrl }
      : null,
    settings.youtubeUrl ? { label: "YouTube", url: settings.youtubeUrl } : null,
    settings.tiktokUrl ? { label: "TikTok", url: settings.tiktokUrl } : null,
    settings.spotifyUrl ? { label: "Spotify", url: settings.spotifyUrl } : null,
    ...settings.otherSocialLinks,
  ].filter((x): x is { label: string; url: string } => Boolean(x && x.url));

  return (
    <PublicShell>
      <section className="border-b border-border bg-background py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="timecode text-xs font-medium text-accent">{s.label}</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-5xl">
            {headingLines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-secondary">
            {s.intro}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-5">
            <div className="border border-border bg-muted/50 p-6 sm:p-7">
              <p className="timecode text-xs uppercase text-accent">
                {t.contact.directChannels}
              </p>

              <div className="mt-5 space-y-4 text-sm">
                {settings.contactEmail && (
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                    <div>
                      <p className="timecode text-[10px] uppercase text-secondary">
                        {t.contact.emailLabel}
                      </p>
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-accent"
                      >
                        {settings.contactEmail}
                      </a>
                    </div>
                  </div>
                )}

                {settings.businessPhone && (
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                    <div>
                      <p className="timecode text-[10px] uppercase text-secondary">
                        {t.contact.phoneLabel}
                      </p>
                      <p className="font-medium text-foreground">
                        {settings.businessPhone}
                      </p>
                    </div>
                  </div>
                )}

                {settings.location && (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                    <div>
                      <p className="timecode text-[10px] uppercase text-secondary">
                        {t.contact.locationLabel}
                      </p>
                      <p className="font-medium text-foreground">
                        {settings.location}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {socialItems.length > 0 && (
                <div className="mt-6 border-t border-border pt-5">
                  <p className="timecode text-[10.5px] uppercase text-secondary">
                    {t.contact.socialChannels}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {socialItems.map((item) => (
                      <a
                        key={`${item.label}-${item.url}`}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-ring rounded-sm border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-foreground"
                      >
                        {item.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border border-border bg-background p-6">
              <p className="timecode text-[11px] uppercase text-accent">
                {t.contact.demosHeading}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-secondary">
                {s.officeHoursNote}
              </p>
              <Link
                href={s.ctaHref || "/submit"}
                className="focus-ring mt-5 inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-2.5 text-xs font-semibold text-background transition hover:bg-primary-ink"
              >
                {s.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            {s.showForm && <ContactForm locale={locale} />}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
