"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { getMessages, type Locale } from "@/lib/i18n";

const CATEGORIES = [
  "General",
  "Artist Inquiry",
  "Distribution Partnership",
  "Press & Licensing",
  "Rights & Clearance",
] as const;

export default function ContactForm({ locale = "en" }: { locale?: Locale }) {
  const t = getMessages(locale).contact.form;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("General");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentId, setSentId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, category, subject, message }),
      });

      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok || !data.id) {
        throw new Error(data.error || "Unable to send message");
      }

      setSentId(data.id);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSubmitting(false);
    }
  }

  if (sentId) {
    return (
      <div className="border border-border bg-background p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <div>
            <p className="timecode text-xs uppercase text-accent">
              {t.successTag}
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold text-foreground">
              {t.successTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-secondary">
              {t.successBody}{" "}
              <span className="timecode text-foreground">{sentId}</span>
            </p>
            <button
              type="button"
              onClick={() => setSentId(null)}
              className="focus-ring mt-6 rounded-sm border border-border px-4 py-2 text-xs font-semibold text-foreground transition hover:border-foreground"
            >
              {t.sendAnother}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 border border-border bg-background p-6 sm:p-8"
    >
      {error && (
        <div
          role="alert"
          className="rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="timecode block text-[11px] uppercase text-secondary"
          >
            {t.fullName}
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.namePlaceholder}
            className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="timecode block text-[11px] uppercase text-secondary"
          >
            {t.email}
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.emailPlaceholder}
            className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-category"
            className="timecode block text-[11px] uppercase text-secondary"
          >
            {t.category}
          </label>
          <select
            id="contact-category"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as (typeof CATEGORIES)[number])
            }
            className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t.categories[c]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="timecode block text-[11px] uppercase text-secondary"
          >
            {t.subject}
          </label>
          <input
            id="contact-subject"
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={t.subjectPlaceholder}
            className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="timecode block text-[11px] uppercase text-secondary"
        >
          {t.message}
        </label>
        <textarea
          id="contact-message"
          required
          rows={5}
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t.messagePlaceholder}
          className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="focus-ring inline-flex items-center gap-2 rounded-sm bg-primary px-6 py-3 text-sm font-semibold text-background transition hover:bg-primary-ink disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitting ? t.sending : t.sendInquiry}
      </button>
    </form>
  );
}
