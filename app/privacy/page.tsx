import type { Metadata } from "next";
import Link from "next/link";
import PublicShell from "@/components/PublicShell";
import { getWebsiteSettings } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description:
    "How AF Creative Studio handles music submissions, private audio masters, and contact inquiries.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const settings = await getWebsiteSettings();

  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 lg:py-20">
        <p className="timecode text-xs uppercase text-accent">
          LEGAL // PRIVACY NOTICE
        </p>
        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-foreground">
          Privacy &amp; Submission Handling
        </h1>

        <div className="mt-8 space-y-8 border-t border-border pt-8 text-[15px] leading-relaxed text-secondary">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              1. Music Submissions &amp; Private Audio Masters
            </h2>
            <p className="mt-2">
              Audio files, cover artwork, songwriter/producer credits, ownership
              information, and supporting documents uploaded through{" "}
              <Link href="/submit" className="underline">
                /submit
              </Link>{" "}
              are stored privately for internal A&amp;R and release evaluation by
              authorized {settings.siteName} personnel. Submitted audio masters
              are never exposed publicly.
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              2. Contact &amp; Artist Correspondence
            </h2>
            <p className="mt-2">
              Information provided in submission and contact forms (including
              artist name, optional legal name, email address, phone number,
              country, and project details) is used solely to review your music,
              verify rights readiness, and respond to your inquiry.
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              3. Data Inquiries
            </h2>
            <p className="mt-2">
              To request updates or deletion of your submission or contact
              record, please email{" "}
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
