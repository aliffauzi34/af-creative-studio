"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, Check, MailOpen, Trash2 } from "lucide-react";
import { formatReleaseDate } from "@/lib/slug";

export interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  category: string;
  message: string;
  isRead: boolean;
  isArchived: boolean;
  internalNotes: string;
  createdAt: string;
}

export default function MessagesManager({
  initialMessages,
}: {
  initialMessages: ContactMessageItem[];
}) {
  const router = useRouter();
  const [messages, setMessages] = useState(initialMessages);
  const [filter, setFilter] = useState<"active" | "unread" | "archived">(
    "active"
  );

  const visible = messages.filter((m) => {
    if (filter === "unread") return !m.isRead && !m.isArchived;
    if (filter === "archived") return m.isArchived;
    return !m.isArchived;
  });

  async function patchMessage(
    id: string,
    body: { isRead?: boolean; isArchived?: boolean; internalNotes?: string }
  ) {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const data = (await res.json()) as { message: ContactMessageItem };
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? data.message : m))
      );
      router.refresh();
    }
  }

  async function deleteMessage(id: string) {
    if (!window.confirm("Delete this contact message permanently?")) return;
    const res = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-5">
        <p className="timecode text-xs uppercase text-accent">
          INBOX // CONTACT INQUIRIES
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
          Contact Messages
        </h1>
      </div>

      <div className="flex gap-2">
        {(
          [
            ["active", "Active"],
            ["unread", "Unread"],
            ["archived", "Archived"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-sm px-4 py-1.5 text-xs font-semibold ${
              filter === key
                ? "bg-primary text-background"
                : "border border-border bg-background text-secondary hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visible.length > 0 ? (
          visible.map((m) => (
            <div
              key={m.id}
              className={`border bg-background p-6 ${
                m.isRead ? "border-border" : "border-primary"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {!m.isRead && (
                      <span className="timecode rounded-sm bg-accent px-1.5 py-0.5 text-[9.5px] font-semibold uppercase text-primary-ink">
                        Unread
                      </span>
                    )}
                    <span className="timecode rounded-sm border border-border px-2 py-0.5 text-[10px] uppercase text-secondary">
                      {m.category}
                    </span>
                    <span className="timecode text-[11px] text-secondary">
                      {formatReleaseDate(m.createdAt)}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-lg font-bold text-foreground">
                    {m.subject}
                  </h2>
                  <p className="text-xs text-secondary">
                    From <strong className="text-foreground">{m.name}</strong> (
                    <a href={`mailto:${m.email}`} className="underline">
                      {m.email}
                    </a>
                    )
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => patchMessage(m.id, { isRead: !m.isRead })}
                    className="inline-flex items-center gap-1 rounded-sm border border-border px-2.5 py-1.5 text-xs text-foreground hover:border-foreground"
                  >
                    {m.isRead ? (
                      <>
                        <MailOpen className="h-3.5 w-3.5" />
                        Mark Unread
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Mark Read
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      patchMessage(m.id, { isArchived: !m.isArchived })
                    }
                    className="inline-flex items-center gap-1 rounded-sm border border-border px-2.5 py-1.5 text-xs text-foreground hover:border-foreground"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    {m.isArchived ? "Unarchive" : "Archive"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMessage(m.id)}
                    className="rounded-sm border border-border p-1.5 text-secondary hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line border-t border-border pt-4 text-sm leading-relaxed text-foreground">
                {m.message}
              </p>
            </div>
          ))
        ) : (
          <div className="border border-border bg-background p-10 text-center text-sm text-secondary">
            No contact messages in this view.
          </div>
        )}
      </div>
    </div>
  );
}
