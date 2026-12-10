"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function AdminSetupForm({
  siteName,
  logoUrl,
  tokenRequired,
}: {
  siteName: string;
  logoUrl: string;
  tokenRequired: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [setupToken, setSetupToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, setupToken }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Setup failed");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Setup failed");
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
              One-Time Initial Setup
            </p>
          </div>
        </div>

        <h1 className="mt-6 font-display text-2xl font-extrabold tracking-tight text-foreground">
          Create Super Admin
        </h1>
        <p className="mt-1.5 text-sm text-secondary">
          This route permanently locks after the first administrator account is
          created.
        </p>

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
              htmlFor="setup-name"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              Full Name
            </label>
            <input
              id="setup-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Label Administrator"
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="setup-email"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              Email Address
            </label>
            <input
              id="setup-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@afcreative.my.id"
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="setup-password"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              Password (min 10 characters)
            </label>
            <input
              id="setup-password"
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="setup-confirm"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              Confirm Password
            </label>
            <input
              id="setup-confirm"
              type="password"
              required
              minLength={10}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          {tokenRequired && (
            <div>
              <label
                htmlFor="setup-token"
                className="timecode block text-[11px] uppercase text-secondary"
              >
                ADMIN_SETUP_TOKEN
              </label>
              <input
                id="setup-token"
                type="password"
                required
                value={setupToken}
                onChange={(e) => setSetupToken(e.target.value)}
                className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="focus-ring flex w-full items-center justify-center gap-2 rounded-sm bg-primary px-5 py-3 text-sm font-semibold text-background transition hover:bg-primary-ink disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Initializing..." : "Initialize Admin CMS"}
          </button>
        </form>

        <div className="mt-6 border-t border-border pt-4 text-center">
          <Link
            href="/admin/login"
            className="timecode text-[11px] uppercase text-secondary hover:text-foreground"
          >
            Already configured? Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
