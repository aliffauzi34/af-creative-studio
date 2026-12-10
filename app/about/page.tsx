import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PublicShell from "@/components/PublicShell";
import { getAboutPageData, getWebsiteSettings } from "@/lib/site-data";
import { getRequestLocale } from "@/lib/locale";
import { getMessages } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const page = await getAboutPageData(locale);
  return {
    title: page.metaTitle || "About",
    description: page.metaDescription,
    alternates: { canonical: "/about" },
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      url: "/about",
      images: page.ogImageUrl ? [{ url: page.ogImageUrl }] : undefined,
    },
  };
}

export default async function AboutPage() {
  const locale = await getRequestLocale();
  const t = getMessages(locale);

  const [page, settings] = await Promise.all([
    getAboutPageData(locale),
    getWebsiteSettings(locale),
  ]);
  const s = page.sections;
  const headingLines = s.heading.split("\n");
  const logoUrl = settings.darkLogoUrl || settings.primaryLogoUrl || "/logo.png";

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

      <section className="border-b border-border bg-muted/50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <p className="timecode text-xs uppercase text-accent">
                {t.about.storyLabel}
              </p>
              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {s.storyHeading}
              </h2>
              <p className="mt-5 whitespace-pre-line text-[15.5px] leading-relaxed text-secondary">
                {s.storyBody}
              </p>
            </div>

            <div className="lg:col-span-5">
              {s.imageUrl ? (
                <div className="border border-border bg-background p-3">
                  <div className="aspect-[4/5] overflow-hidden border border-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={s.imageUrl}
                      alt={settings.siteName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              ) : (
                <div className="border border-border bg-background p-8">
                  <p className="timecode text-[10.5px] uppercase text-secondary">
                    {t.about.identityLabel} {"//"} {settings.siteName}
                  </p>
                  <div className="my-8 flex items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logoUrl}
                      alt={settings.siteName}
                      className="h-10 w-auto object-contain"
                    />
                    <div className="h-10 w-px bg-border" />
                    <div>
                      <p className="font-display text-base font-extrabold uppercase text-foreground">
                        {settings.siteName}
                      </p>
                      <p className="text-xs text-secondary">{settings.tagline}</p>
                    </div>
                  </div>
                  <p className="border-t border-border pt-5 text-sm leading-relaxed text-secondary">
                    {settings.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {s.showFocus && (
        <section className="border-b border-border bg-background py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-10 border-b border-border pb-6">
              <p className="timecode text-xs uppercase text-accent">
                {t.about.practiceLabel}
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {s.focusHeading}
              </h2>
              <p className="mt-2 max-w-xl text-[15px] text-secondary">
                {s.focusBody}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2">
              {s.pillars.map((pillar) => (
                <div key={pillar.code} className="bg-background p-7 sm:p-8">
                  <span className="timecode inline-block rounded-sm bg-primary px-2.5 py-1 text-[11px] font-medium text-accent">
                    {pillar.code}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-secondary">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border border-border bg-muted/50 p-7">
              <div>
                <p className="font-display text-lg font-bold text-foreground">
                  {t.about.ctaQuestionPrefix} {settings.siteName}?
                </p>
                <p className="mt-1 text-sm text-secondary">
                  {t.about.ctaQuestionDesc}
                </p>
              </div>
              <Link
                href={s.ctaHref || "/submit"}
                className="focus-ring inline-flex items-center gap-2 rounded-sm bg-primary px-6 py-3 text-sm font-semibold text-background transition hover:bg-primary-ink"
              >
                {s.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </PublicShell>
  );
}
