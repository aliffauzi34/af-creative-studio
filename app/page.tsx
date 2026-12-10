import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import PublicShell from "@/components/PublicShell";
import Reveal from "@/components/Reveal";
import ReleaseCard from "@/components/ReleaseCard";
import ArtistCard from "@/components/ArtistCard";
import {
  getHomePageData,
  getPublishedArtists,
  getPublishedReleases,
  getWebsiteSettings,
} from "@/lib/site-data";
import { DEFAULT_DISTRIBUTION_SECTIONS } from "@/lib/defaults";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, homePage, releases, artists] = await Promise.all([
    getWebsiteSettings(),
    getHomePageData(),
    getPublishedReleases({ limit: 6 }),
    getPublishedArtists(6),
  ]);

  const sections = homePage.sections;
  const heroTitleLines = settings.heroTitle.split("\n");
  const aboutHeadingLines = sections.aboutHeading.split("\n");
  const artistsHeadingLines = sections.artistsHeading.split("\n");
  const logoUrl = settings.darkLogoUrl || settings.primaryLogoUrl || "/logo.png";

  return (
    <PublicShell>
      {/* SECTION 01 — HERO */}
      <section className="relative overflow-hidden border-b border-border bg-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-[440px] w-[440px] opacity-[0.035] sm:h-[560px] sm:w-[560px]"
          style={{
            background: "var(--primary)",
            clipPath: "polygon(50% 0, 100% 100%, 0 100%)",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:pb-24 lg:pt-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <Reveal delay={0} y={10}>
                <p className="timecode inline-flex items-center gap-2 text-xs font-medium text-accent">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
                  {settings.heroLabel}
                </p>
              </Reveal>

              <Reveal delay={90} y={14}>
                <h1 className="mt-5 font-display text-[2.65rem] font-extrabold leading-[1.03] tracking-tight text-foreground sm:text-[3.5rem] lg:text-[4.25rem]">
                  {heroTitleLines.map((line, i) => (
                    <span key={i} className="block">
                      {i === heroTitleLines.length - 1 ? (
                        <span className="relative inline-block">
                          {line}
                          <span
                            aria-hidden="true"
                            className="absolute -bottom-1 left-0 h-[3px] w-full bg-accent"
                          />
                        </span>
                      ) : (
                        line
                      )}
                    </span>
                  ))}
                </h1>
              </Reveal>

              <Reveal delay={170} y={14}>
                <p className="mt-7 max-w-xl text-[16px] leading-relaxed text-secondary sm:text-[17px]">
                  {settings.heroDescription}
                </p>
              </Reveal>

              <Reveal delay={250} y={14}>
                <div className="mt-9 flex flex-wrap items-center gap-3.5">
                  <Link
                    href={settings.heroPrimaryCtaHref || "/music"}
                    className="focus-ring inline-flex items-center gap-2 rounded-sm bg-primary px-6 py-3.5 text-sm font-semibold text-background transition duration-200 hover:-translate-y-0.5 hover:bg-primary-ink"
                  >
                    {settings.heroPrimaryCtaLabel || "Explore Music"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={settings.heroSecondaryCtaHref || "/submit"}
                    className="focus-ring inline-flex items-center gap-2 rounded-sm border border-foreground/20 px-6 py-3.5 text-sm font-semibold text-foreground transition duration-200 hover:-translate-y-0.5 hover:border-foreground"
                  >
                    {settings.heroSecondaryCtaLabel || "Submit Your Music"}
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={330} y={10}>
                <div className="mt-12 grid grid-cols-3 gap-4 border-t border-border pt-6 sm:max-w-md">
                  <div>
                    <p className="timecode text-[10px] uppercase text-secondary">
                      Focus
                    </p>
                    <p className="mt-1 text-[13px] font-semibold text-foreground">
                      Independent Releases
                    </p>
                  </div>
                  <div>
                    <p className="timecode text-[10px] uppercase text-secondary">
                      Operations
                    </p>
                    <p className="mt-1 text-[13px] font-semibold text-foreground">
                      Music Distribution
                    </p>
                  </div>
                  <div>
                    <p className="timecode text-[10px] uppercase text-secondary">
                      A&amp;R
                    </p>
                    <p className="mt-1 text-[13px] font-semibold text-foreground">
                      Open Submissions
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-5">
              <Reveal delay={140} y={16}>
                {settings.heroArtworkUrl ? (
                  <div className="border border-border bg-muted p-4">
                    <div className="aspect-square overflow-hidden border border-border bg-background">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={settings.heroArtworkUrl}
                        alt={settings.siteName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="timecode text-[10px] uppercase text-secondary">
                        {settings.siteName}
                      </span>
                      <span className="timecode text-[10px] uppercase text-accent">
                        EDITION // LABEL
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="relative border border-border bg-muted p-6 sm:p-8">
                    <div className="flex items-center justify-between border-b border-border pb-4">
                      <span className="timecode text-[10.5px] uppercase text-secondary">
                        LABEL EDITION // AF-00
                      </span>
                      <span className="inline-flex items-center gap-1.5 timecode text-[10.5px] uppercase text-foreground">
                        <span className="h-2 w-2 rounded-full bg-accent" />
                        STEREO MASTER
                      </span>
                    </div>

                    <div className="relative my-8 flex aspect-square items-center justify-center border border-border bg-background p-8">
                      {/* Architectural vinyl sleeve disc motif */}
                      <div className="relative flex h-full w-full items-center justify-center rounded-full border border-border">
                        <div className="flex h-[76%] w-[76%] items-center justify-center rounded-full border border-border/80">
                          <div className="flex h-[54%] w-[54%] items-center justify-center rounded-full border border-primary/20 bg-primary p-6">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={
                                settings.lightLogoUrl || "/logo-light.png"
                              }
                              alt={settings.siteName}
                              className="h-7 w-auto object-contain"
                            />
                          </div>
                        </div>
                      </div>
                      <span className="timecode absolute bottom-3 left-3 text-[9.5px] uppercase text-secondary">
                        33⅓ RPM
                      </span>
                      <span className="timecode absolute bottom-3 right-3 text-[9.5px] uppercase text-secondary">
                        INDEPENDENT
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-border pt-4">
                      <div>
                        <p className="font-display text-sm font-bold uppercase tracking-tight text-foreground">
                          {settings.siteName}
                        </p>
                        <p className="text-[12px] text-secondary">
                          {settings.tagline}
                        </p>
                      </div>
                      <Link
                        href="/submit"
                        className="focus-ring timecode inline-flex items-center gap-1 border border-border bg-background px-3 py-1.5 text-[10.5px] font-medium uppercase text-foreground transition hover:border-foreground"
                      >
                        Demo Desk
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                )}
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 02 — LATEST RELEASES */}
      {sections.releasesVisible && (
        <section className="border-b border-border bg-muted/60">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
            <Reveal>
              <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end">
                <div>
                  <p className="timecode text-xs font-medium text-accent">
                    {sections.releasesLabel}
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                    {sections.releasesHeading}
                  </h2>
                </div>
                <div className="flex flex-col items-start gap-4 md:items-end">
                  <p className="max-w-md text-[14.5px] leading-relaxed text-secondary md:text-right">
                    {sections.releasesDescription}
                  </p>
                  <Link
                    href="/music"
                    className="focus-ring timecode inline-flex items-center gap-1.5 text-xs font-medium uppercase text-foreground transition hover:text-accent"
                  >
                    {sections.releasesCtaLabel || "View All Releases"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </Reveal>

            {releases.length > 0 ? (
              <div className="mt-10 space-y-10">
                {releases.length > 0 && (
                  <Reveal delay={60}>
                    <ReleaseCard
                      release={releases[0]}
                      logoUrl={logoUrl}
                      featuredLayout
                    />
                  </Reveal>
                )}

                {releases.length > 1 && (
                  <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {releases.slice(1).map((release, idx) => (
                      <Reveal key={release.id} delay={(idx % 3) * 70}>
                        <ReleaseCard release={release} logoUrl={logoUrl} />
                      </Reveal>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Reveal delay={80}>
                <div className="mt-10 grid grid-cols-1 gap-8 border border-border bg-background p-8 sm:p-10 md:grid-cols-12 md:items-center">
                  <div className="md:col-span-8">
                    <span className="timecode text-[11px] uppercase text-accent">
                      CATALOG // OPEN FOR CURATION
                    </span>
                    <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground">
                      Published releases will appear here.
                    </h3>
                    <p className="mt-2.5 max-w-xl text-[14.5px] leading-relaxed text-secondary">
                      AF Creative Studio publishes curated singles, EPs, and
                      albums managed directly through our label catalog.
                      Independent artists with upcoming material are invited to
                      submit their music for review.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 md:col-span-4 md:justify-end">
                    <Link
                      href="/submit"
                      className="focus-ring rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-ink"
                    >
                      Submit Your Music
                    </Link>
                    <Link
                      href="/music"
                      className="focus-ring rounded-sm border border-border px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-foreground"
                    >
                      {sections.releasesCtaLabel || "View All Releases"}
                    </Link>
                  </div>
                </div>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* SECTION 03 — OUR ARTISTS */}
      {sections.artistsVisible && (
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
            <Reveal>
              <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end">
                <div>
                  <p className="timecode text-xs font-medium text-accent">
                    {sections.artistsLabel}
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                    {artistsHeadingLines.map((line, i) => (
                      <span key={i} className="block">
                        {line}
                      </span>
                    ))}
                  </h2>
                </div>
                <div className="flex flex-col items-start gap-4 md:items-end">
                  <p className="max-w-md text-[14.5px] leading-relaxed text-secondary md:text-right">
                    {sections.artistsDescription}
                  </p>
                  <Link
                    href="/artists"
                    className="focus-ring timecode inline-flex items-center gap-1.5 text-xs font-medium uppercase text-foreground transition hover:text-accent"
                  >
                    Explore Artists
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </Reveal>

            {artists.length > 0 ? (
              <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {artists.map((artist, idx) => (
                  <Reveal key={artist.id} delay={(idx % 3) * 70}>
                    <ArtistCard artist={artist} logoUrl={logoUrl} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <Reveal delay={80}>
                <div className="mt-10 border border-border bg-muted/60 p-8 sm:p-10">
                  <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                    <div>
                      <span className="timecode text-[11px] uppercase text-secondary">
                        ROSTER // EDITORIAL SHOWCASE
                      </span>
                      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-secondary">
                        Artist profiles published in the AF Creative Studio CMS
                        are featured here. We showcase only active collaborators
                        and verified releases.
                      </p>
                    </div>
                    <Link
                      href="/artists"
                      className="focus-ring inline-flex shrink-0 items-center gap-2 rounded-sm border border-foreground/20 px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-foreground"
                    >
                      View Artist Directory
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* SECTION 04 — MUSIC DISTRIBUTION */}
      {sections.distributionVisible && (
        <section className="border-b border-border bg-muted/60">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <Reveal>
                  <p className="timecode text-xs font-medium text-accent">
                    {sections.distributionLabel}
                  </p>
                  <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                    {sections.distributionHeading}
                  </h2>
                  <p className="mt-4 text-[15.5px] leading-relaxed text-secondary">
                    {sections.distributionDescription}
                  </p>
                  <p className="mt-4 text-[14px] leading-relaxed text-secondary">
                    {sections.distributionProcessSummary}
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Link
                      href={sections.distributionCtaHref || "/submit"}
                      className="focus-ring inline-flex items-center gap-2 rounded-sm bg-primary px-6 py-3 text-sm font-semibold text-background transition hover:bg-primary-ink"
                    >
                      {sections.distributionCtaLabel || "Submit Your Music"}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/distribution"
                      className="focus-ring rounded-sm border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground transition hover:border-foreground"
                    >
                      Full Workflow
                    </Link>
                  </div>
                </Reveal>
              </div>

              <div className="lg:col-span-7">
                <div className="border border-border bg-background">
                  {DEFAULT_DISTRIBUTION_SECTIONS.steps.map((step, i) => (
                    <Reveal key={step.step} delay={i * 60}>
                      <div
                        className={`grid grid-cols-12 gap-4 p-5 sm:p-6 ${
                          i < DEFAULT_DISTRIBUTION_SECTIONS.steps.length - 1
                            ? "border-b border-border"
                            : ""
                        }`}
                      >
                        <div className="col-span-2 sm:col-span-1">
                          <span className="timecode inline-flex h-7 w-7 items-center justify-center rounded-sm bg-primary text-[11px] font-medium text-accent">
                            {step.step}
                          </span>
                        </div>
                        <div className="col-span-10 sm:col-span-11">
                          <h3 className="font-display text-base font-bold text-foreground">
                            {step.title}
                          </h3>
                          <p className="mt-1.5 text-[13.5px] leading-relaxed text-secondary">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 05 — ABOUT THE LABEL */}
      {sections.aboutVisible && (
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Reveal>
                  <p className="timecode text-xs font-medium text-accent">
                    {sections.aboutLabel}
                  </p>
                  <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                    {aboutHeadingLines.map((line, i) => (
                      <span key={i} className="block">
                        {line}
                      </span>
                    ))}
                  </h2>
                  <p className="mt-5 whitespace-pre-line text-[15.5px] leading-relaxed text-secondary">
                    {sections.aboutBody}
                  </p>
                  <div className="mt-8">
                    <Link
                      href={sections.aboutCtaHref || "/about"}
                      className="focus-ring timecode inline-flex items-center gap-2 border-b border-foreground pb-1 text-xs font-medium uppercase text-foreground transition hover:border-accent hover:text-accent"
                    >
                      {sections.aboutCtaLabel || "Read Our Approach"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </Reveal>
              </div>

              <div className="lg:col-span-5">
                <Reveal delay={100}>
                  {sections.aboutImageUrl ? (
                    <div className="border border-border bg-muted p-3">
                      <div className="aspect-[4/3] overflow-hidden border border-border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={sections.aboutImageUrl}
                          alt={settings.siteName}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="border border-border bg-muted p-8">
                      <span className="timecode text-[10.5px] uppercase text-secondary">
                        COLOPHON // {settings.siteName}
                      </span>
                      <div className="my-8 flex items-center gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={logoUrl}
                          alt={settings.siteName}
                          className="h-9 w-auto object-contain"
                        />
                        <div className="h-9 w-px bg-border" />
                        <p className="font-display text-sm font-extrabold uppercase tracking-tight text-foreground">
                          Independent Record Label
                        </p>
                      </div>
                      <dl className="grid grid-cols-2 gap-4 border-t border-border pt-5 text-[13px]">
                        <div>
                          <dt className="timecode text-[10px] uppercase text-secondary">
                            Category
                          </dt>
                          <dd className="mt-1 font-medium text-foreground">
                            Record Label &amp; Distribution
                          </dd>
                        </div>
                        <div>
                          <dt className="timecode text-[10px] uppercase text-secondary">
                            Contact
                          </dt>
                          <dd className="mt-1 truncate font-medium text-foreground">
                            {settings.contactEmail}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  )}
                </Reveal>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 06 — FINAL CTA */}
      {sections.finalCtaVisible && (
        <section className="relative overflow-hidden bg-primary text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-[360px] w-[360px] opacity-[0.07]"
            style={{
              background: "var(--accent)",
              clipPath: "polygon(50% 0, 100% 100%, 0 100%)",
            }}
          />
          <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
            <Reveal>
              <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
                <div>
                  <p className="timecode text-xs font-medium text-accent">
                    05:00 — NEXT RELEASE
                  </p>
                  <h2 className="mt-4 max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                    {sections.finalCtaHeading}
                  </h2>
                  <p className="mt-4 max-w-lg text-[15.5px] leading-relaxed text-white/75">
                    {sections.finalCtaDescription}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={sections.finalCtaHref || "/submit"}
                    className="focus-ring inline-flex items-center gap-2 rounded-sm bg-accent px-7 py-3.5 text-sm font-semibold text-primary-ink transition duration-200 hover:-translate-y-0.5 hover:brightness-95"
                  >
                    {sections.finalCtaLabel || "Submit Your Music"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/contact"
                    className="focus-ring rounded-sm border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/60"
                  >
                    Contact Label
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </PublicShell>
  );
}
