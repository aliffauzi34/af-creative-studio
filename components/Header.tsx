"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import type { NavigationItemData, WebsiteSettingsData } from "@/lib/defaults";
import { getMessages, type Locale } from "@/lib/i18n";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function Header({
  settings,
  navItems,
  locale,
}: {
  settings: WebsiteSettingsData;
  navItems: NavigationItemData[];
  locale: Locale;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = getMessages(locale);

  const regularLinks = navItems.filter((item) => item.isVisible && !item.isPrimaryCta);
  const ctaLink =
    navItems.find((item) => item.isVisible && item.isPrimaryCta) ?? {
      id: "fallback-submit",
      label: t.common.submitMusicFallback,
      href: "/submit",
      location: "HEADER" as const,
      order: 99,
      isVisible: true,
      isPrimaryCta: true,
      openInNewTab: false,
    };

  const logoSrc = settings.darkLogoUrl || settings.primaryLogoUrl || "/logo.png";

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-[3px] z-40 border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          className="focus-ring flex items-center gap-3 rounded-sm"
          onClick={() => setMobileOpen(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoSrc}
            alt={settings.siteName}
            className="h-5 w-auto object-contain"
          />
          <span className="font-display text-[14.5px] font-extrabold tracking-tight text-foreground uppercase">
            {settings.siteName}
          </span>
        </Link>

        <nav
          aria-label={t.header.navAria}
          className="hidden items-center gap-6 lg:flex"
        >
          {regularLinks.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.id}
                href={item.href}
                target={item.openInNewTab ? "_blank" : undefined}
                rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                data-active={active ? "true" : "false"}
                className={`focus-ring link-underline rounded-sm text-[13.5px] font-medium transition-colors ${
                  active
                    ? "text-foreground"
                    : "text-foreground/70 hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">
            <LanguageSwitcher locale={locale} />
          </div>

          <Link
            href={ctaLink.href}
            target={ctaLink.openInNewTab ? "_blank" : undefined}
            rel={ctaLink.openInNewTab ? "noopener noreferrer" : undefined}
            className="focus-ring hidden rounded-sm bg-primary px-4 py-2 text-[13px] font-semibold text-background transition hover:bg-primary-ink sm:inline-flex"
          >
            {ctaLink.label}
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? t.common.closeMenu : t.common.openMenu}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-sm border border-border text-foreground transition hover:border-foreground/40 lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-5 py-6 sm:px-8 lg:hidden">
          <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-4 sm:hidden">
            <span className="timecode text-[11px] uppercase text-secondary">
              {t.common.languageLabel}
            </span>
            <LanguageSwitcher locale={locale} />
          </div>

          <nav aria-label={t.header.mobileNavAria} className="flex flex-col gap-1">
            {regularLinks.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  target={item.openInNewTab ? "_blank" : undefined}
                  rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`focus-ring flex items-center justify-between border-b border-border/60 py-3 text-[15px] font-medium ${
                    active ? "text-foreground" : "text-foreground/75"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  )}
                </Link>
              );
            })}
            <Link
              href={ctaLink.href}
              onClick={() => setMobileOpen(false)}
              className="focus-ring mt-4 inline-flex items-center justify-center rounded-sm bg-primary px-5 py-3 text-sm font-semibold text-background"
            >
              {ctaLink.label}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
