"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Disc3,
  ExternalLink,
  FileText,
  Globe,
  Home,
  Inbox,
  LayoutDashboard,
  ListTree,
  LogOut,
  Mail,
  Menu,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import type { AdminRole } from "@prisma/client";

const NAV_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/settings", label: "Website Settings", icon: Settings },
  { href: "/admin/homepage", label: "Homepage Editor", icon: Home },
  { href: "/admin/pages", label: "Pages", icon: FileText },
  { href: "/admin/releases", label: "Music Releases", icon: Disc3 },
  { href: "/admin/artists", label: "Artists", icon: Users },
  { href: "/admin/submissions", label: "Music Submissions", icon: Inbox },
  { href: "/admin/messages", label: "Contact Messages", icon: Mail },
  { href: "/admin/navigation", label: "Navigation Settings", icon: ListTree },
  { href: "/admin/seo", label: "SEO Settings", icon: Search },
  { href: "/admin/users", label: "Admin Users", icon: Globe },
];

export default function AdminShell({
  user,
  siteName,
  lightLogoUrl,
  children,
}: {
  user: { id: string; name: string; email: string; role: AdminRole };
  siteName: string;
  lightLogoUrl: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const sidebarBody = (
    <div className="flex h-full flex-col bg-primary-ink text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link
          href="/admin"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightLogoUrl || "/logo-light.png"}
            alt={siteName}
            className="h-4 w-auto object-contain"
          />
          <div>
            <p className="font-display text-xs font-extrabold tracking-tight uppercase text-white">
              {siteName}
            </p>
            <p className="timecode text-[9.5px] uppercase text-accent">
              Label CMS
            </p>
          </div>
        </Link>
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="rounded p-1 text-white/70 hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {NAV_LINKS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-sm px-3 py-2 text-[13px] font-medium transition ${
                active
                  ? "bg-white/10 text-white"
                  : "text-white/65 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active ? "text-accent" : "text-white/50"
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <Link
          href="/"
          target="_blank"
          className="mb-3 flex items-center justify-between rounded-sm border border-white/15 px-3 py-2 text-xs font-medium text-white/85 transition hover:border-accent hover:text-white"
        >
          <span>View Public Site</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <div className="mb-3 px-1">
          <p className="truncate text-xs font-semibold text-white">
            {user.name}
          </p>
          <p className="truncate text-[11px] text-white/55">{user.email}</p>
          <span className="timecode mt-1 inline-block rounded-sm bg-white/10 px-1.5 py-0.5 text-[9.5px] uppercase text-accent">
            {user.role}
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-2 rounded-sm border border-white/15 px-3 py-2 text-xs font-medium text-white/80 transition hover:bg-white/10 hover:text-white disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>{loggingOut ? "Signing out..." : "Logout"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-muted/40 text-foreground">
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarBody}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{sidebarBody}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background px-5 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="inline-flex items-center gap-2 rounded-sm border border-border px-2.5 py-1.5 text-xs font-medium text-foreground"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
          <span className="font-display text-xs font-extrabold uppercase text-foreground">
            {siteName} CMS
          </span>
          <Link href="/" className="text-xs font-medium text-secondary">
            Site
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
