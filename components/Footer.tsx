import Link from "next/link";
import type { WebsiteSettingsData } from "@/lib/defaults";
import { getMessages, type Locale } from "@/lib/i18n";

export default function Footer({
  settings,
  locale,
}: {
  settings: WebsiteSettingsData;
  locale: Locale;
}) {
  const t = getMessages(locale);
  const year = new Date().getUTCFullYear();
  const copyright = settings.footerCopyright.replace("{year}", String(year));
  const lightLogo =
    settings.lightLogoUrl || settings.primaryLogoUrl || "/logo-light.png";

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
    <footer className="mt-auto bg-primary-ink text-white">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="focus-ring inline-flex items-center gap-3 rounded-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightLogo}
                alt={settings.siteName}
                className="h-5 w-auto object-contain"
              />
              <span className="font-display text-sm font-extrabold tracking-tight uppercase text-white">
                {settings.siteName}
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-white/70">
              {settings.footerDescription}
            </p>
            {settings.location && (
              <p className="timecode mt-4 text-[11px] uppercase text-white/45">
                {settings.location}
              </p>
            )}
          </div>

          <div className="md:col-span-3">
            <p className="timecode text-[11px] font-medium uppercase text-accent">
              {t.footer.navigation}
            </p>
            <ul className="mt-4 space-y-2.5 text-[13.5px]">
              {settings.footerLinks.map((link, idx) => (
                <li key={`${link.href}-${idx}`}>
                  <Link
                    href={link.href}
                    target={link.openInNewTab ? "_blank" : undefined}
                    rel={link.openInNewTab ? "noopener noreferrer" : undefined}
                    className="focus-ring rounded-sm text-white/75 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="timecode text-[11px] font-medium uppercase text-accent">
              {t.footer.labelDesk}
            </p>
            <div className="mt-4 space-y-2 text-[13.5px] text-white/75">
              {settings.contactEmail && (
                <div>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="focus-ring rounded-sm underline decoration-white/25 underline-offset-4 transition hover:text-white hover:decoration-accent"
                  >
                    {settings.contactEmail}
                  </a>
                </div>
              )}
              {settings.businessPhone && (
                <div className="timecode text-[12px] text-white/60">
                  {settings.businessPhone}
                </div>
              )}
            </div>

            {socialItems.length > 0 && (
              <div className="mt-6">
                <p className="timecode text-[11px] uppercase text-white/45">
                  {t.footer.channels}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-3">
                  {socialItems.map((s) => (
                    <a
                      key={`${s.label}-${s.url}`}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-ring rounded-sm border border-white/15 px-3 py-1 text-[12px] text-white/80 transition hover:border-accent hover:text-white"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-7 text-[12px] text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>{copyright}</p>
          <p className="timecode text-[11px] uppercase text-white/45">
            {settings.tagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
