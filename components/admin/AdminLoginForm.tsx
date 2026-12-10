"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function AdminLoginForm({
  siteName,
  logoUrl,
  dbConfigured,
  setupRequired,
}: {
  siteName: string;
  logoUrl: string;
  dbConfigured: boolean;
  setupRequired: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Sign in failed");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/50 px-5 py-12">
      <div className="w-full max-w-md border border-border bg-background p-8">
        <div className="flex items-center gap-3 border-b border-border pb-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoUrl || "/logo.png"}
            alt={siteName}
            className="h-5 w-auto object-contain"
          />
          <div>
            <p className="font-display text-sm font-extrabold uppercase text-foreground">
              {siteName}
            </p>
            <p className="timecode text-[10px] uppercase text-accent">
              Private Label Admin
            </p>
          </div>
        </div>

        <h1 className="mt-6 font-display text-2xl font-extrabold tracking-tight text-foreground">
          Admin Sign In
        </h1>
        <p className="mt-1.5 text-sm text-secondary">
          Authorized record label staff only. Public registration is disabled.
        </p>

        {!dbConfigured && (
          <div className="mt-5 border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
            <strong>Database not configured.</strong> Set{" "}
            <code className="font-mono">DATABASE_URL</code> and{" "}
            <code className="font-mono">AUTH_SECRET</code> in your environment
            and sync the MongoDB schema before signing in.
          </div>
        )}

        {dbConfigured && setupRequired && (
          <div className="mt-5 border border-border bg-muted p-4 text-xs leading-relaxed text-foreground">
            No admin accounts exist yet.{" "}
            <Link
              href="/admin/setup"
              className="font-semibold underline decoration-accent underline-offset-4"
            >
              Initialize the first SUPER_ADMIN account →
            </Link>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !dbConfigured}
            className="focus-ring flex w-full items-center justify-center gap-2 rounded-sm bg-primary px-5 py-3 text-sm font-semibold text-background transition hover:bg-primary-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 border-t border-border pt-4 text-center">
          <Link
            href="/"
            className="timecode text-[11px] uppercase text-secondary hover:text-foreground"
          >
            ← Return to Public Site
          </Link>
        </div>
      </div>
    </div>
  );
}
