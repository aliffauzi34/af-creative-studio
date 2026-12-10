import type { Metadata } from "next";
import Link from "next/link";
import PublicShell from "@/components/PublicShell";
import MusicSubmissionForm from "@/components/MusicSubmissionForm";
import { getSubmitPageData } from "@/lib/site-data";
import { getRequestLocale } from "@/lib/locale";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const page = await getSubmitPageData(locale);
  return {
    title: page.metaTitle || "Submit Your Music",
    description: page.metaDescription,
    alternates: { canonical: "/submit" },
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      url: "/submit",
    },
  };
}

export default async function SubmitMusicPage() {
  const locale = await getRequestLocale();
  const page = await getSubmitPageData(locale);

  return (
    <PublicShell>
      <section className="border-b border-border bg-background py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <p className="timecode text-xs font-medium text-accent">
            {page.sections.label}
          </p>
          <div className="mt-4 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                {page.sections.heading}
              </h1>
              <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-secondary">
                {page.sections.description}
              </p>
            </div>
            <Link
              href={page.sections.ctaHref || "/distribution"}
              className="focus-ring shrink-0 rounded-sm border border-border px-4 py-2.5 text-xs font-semibold text-foreground transition hover:border-foreground"
            >
              {page.sections.ctaLabel}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8 lg:py-16">
        <MusicSubmissionForm locale={locale} />
      </section>
    </PublicShell>
  );
}
