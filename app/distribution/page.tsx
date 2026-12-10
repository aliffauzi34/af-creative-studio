import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PublicShell from "@/components/PublicShell";
import { getDistributionPageData } from "@/lib/site-data";
import { getRequestLocale } from "@/lib/locale";
import { getMessages } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const page = await getDistributionPageData(locale);
  return {
    title: page.metaTitle || "Music Distribution",
    description: page.metaDescription,
    alternates: { canonical: "/distribution" },
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      url: "/distribution",
      images: page.ogImageUrl ? [{ url: page.ogImageUrl }] : undefined,
    },
  };
}

export default async function DistributionPage() {
  const locale = await getRequestLocale();
  const t = getMessages(locale);
  const page = await getDistributionPageData(locale);
  const s = page.sections;
  const headingLines = s.heading.split("\n");

  return (
    <PublicShell>
      <section className="border-b border-border bg-background py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="timecode text-xs font-medium text-accent">
                {s.label}
              </p>
              <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-5xl">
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
            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <Link
                href={s.ctaHref || "/submit"}
                className="focus-ring inline-flex items-center gap-2 rounded-sm bg-primary px-6 py-3.5 text-sm font-semibold text-background transition hover:bg-primary-ink"
              >
                {s.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {s.imageUrl && (
            <div className="mt-10 border border-border bg-muted p-3">
              <div className="aspect-[21/9] overflow-hidden border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.imageUrl}
                  alt="Music distribution"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {s.showSteps && (
        <section className="border-b border-border bg-muted/50 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="timecode text-xs uppercase text-accent">
                  {t.distribution.releaseProcessLabel}
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  {s.stepsHeading}
                </h2>
              </div>
              <p className="timecode text-[11px] uppercase text-secondary">
                {t.distribution.stagesBadge}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-px border border-border bg-border md:grid-cols-5">
              {s.steps.map((step) => (
                <div
                  key={step.step}
                  className="flex flex-col justify-between bg-background p-6"
                >
                  <div>
                    <span className="timecode inline-flex h-8 w-8 items-center justify-center rounded-sm bg-primary text-xs font-medium text-accent">
                      {step.step}
                    </span>
                    <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-[13.5px] leading-relaxed text-secondary">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {s.showTerms && (
        <section className="border-b border-border bg-background py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="timecode text-xs uppercase text-accent">
                  {t.distribution.termsLabel}
                </p>
                <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  {s.termsHeading}
                </h2>
              </div>
              <div className="lg:col-span-7">
                <div className="border border-border bg-muted/40 p-7 sm:p-8">
                  <p className="whitespace-pre-line text-[15px] leading-relaxed text-secondary">
                    {s.termsBody}
                  </p>
                  <div className="mt-6 border-t border-border pt-6">
                    <Link
                      href={s.ctaHref || "/submit"}
                      className="focus-ring inline-flex items-center gap-2 rounded-sm bg-primary px-6 py-3 text-sm font-semibold text-background transition hover:bg-primary-ink"
                    >
                      {s.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </PublicShell>
  );
}
