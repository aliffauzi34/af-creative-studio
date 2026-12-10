"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Plus, Trash2 } from "lucide-react";

export interface NavItemDTO {
  id: string;
  label: string;
  labelId: string;
  href: string;
  location: "HEADER" | "FOOTER";
  order: number;
  isVisible: boolean;
  isPrimaryCta: boolean;
  openInNewTab: boolean;
}

export default function NavigationManager({
  initialItems,
}: {
  initialItems: NavItemDTO[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<NavItemDTO[]>(initialItems);
  const [label, setLabel] = useState("");
  const [labelId, setLabelId] = useState("");
  const [href, setHref] = useState("");
  const [order, setOrder] = useState(initialItems.length + 1);
  const [isPrimaryCta, setIsPrimaryCta] = useState(false);
  const [openInNewTab, setOpenInNewTab] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const res = await fetch("/api/admin/navigation");
    if (res.ok) {
      const d = (await res.json()) as { items: NavItemDTO[] };
      setItems(d.items);
    }
    router.refresh();
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/navigation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          labelId,
          href,
          location: "HEADER",
          order,
          isVisible: true,
          isPrimaryCta,
          openInNewTab,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Unable to add nav item");
      setLabel("");
      setLabelId("");
      setHref("");
      setIsPrimaryCta(false);
      setOpenInNewTab(false);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add item");
    } finally {
      setSaving(false);
    }
  }

  async function patchItem(id: string, body: Partial<NavItemDTO>) {
    const res = await fetch(`/api/admin/navigation/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) await reload();
  }

  async function deleteItem(id: string) {
    if (!window.confirm("Remove this navigation link?")) return;
    const res = await fetch(`/api/admin/navigation/${id}`, {
      method: "DELETE",
    });
    if (res.ok) await reload();
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-5">
        <p className="timecode text-xs uppercase text-accent">
          CMS // HEADER NAVIGATION
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
          Navigation Settings
        </h1>
      </div>

      {error && (
        <div className="rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <form
        onSubmit={handleAdd}
        className="space-y-4 border border-border bg-background p-6"
      >
        <h2 className="font-display text-base font-bold">
          Add Navigation Item
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
          <input
            type="text"
            required
            placeholder="Label EN (e.g. Music)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="rounded-sm border border-border px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Label ID (e.g. Musik)"
            value={labelId}
            onChange={(e) => setLabelId(e.target.value)}
            className="rounded-sm border border-border px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="/music or https://..."
            value={href}
            onChange={(e) => setHref(e.target.value)}
            className="rounded-sm border border-border px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            value={order}
            onChange={(e) => setOrder(Number(e.target.value) || 0)}
            className="rounded-sm border border-border px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-primary px-4 py-2 text-xs font-semibold text-background"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            Add Link
          </button>
        </div>
        <div className="flex flex-wrap gap-6 text-xs">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isPrimaryCta}
              onChange={(e) => setIsPrimaryCta(e.target.checked)}
            />
            Display as Primary CTA Button
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={openInNewTab}
              onChange={(e) => setOpenInNewTab(e.target.checked)}
            />
            Open in New Tab
          </label>
        </div>
      </form>

      <div className="border border-border bg-background">
        {items.length > 0 ? (
          <div className="divide-y divide-border">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="number"
                    min={0}
                    defaultValue={item.order}
                    onBlur={(e) => {
                      const nextOrder = Number(e.target.value);
                      if (nextOrder !== item.order) {
                        patchItem(item.id, { order: nextOrder });
                      }
                    }}
                    className="timecode w-16 rounded-sm border border-border px-2 py-1 text-xs"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">
                        {item.label}
                      </span>
                      {item.labelId && (
                        <span className="timecode text-[10.5px] text-secondary">
                          / {item.labelId}
                        </span>
                      )}
                      {item.isPrimaryCta && (
                        <span className="timecode rounded-sm bg-primary px-1.5 py-0.5 text-[9.5px] uppercase text-accent">
                          Primary CTA
                        </span>
                      )}
                    </div>
                    <p className="timecode text-[11px] text-secondary">
                      {item.href}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      patchItem(item.id, { isPrimaryCta: !item.isPrimaryCta })
                    }
                    className="rounded-sm border border-border px-2.5 py-1 text-xs hover:border-foreground"
                  >
                    {item.isPrimaryCta ? "Standard Link" : "Set Primary CTA"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      patchItem(item.id, { isVisible: !item.isVisible })
                    }
                    className="rounded-sm border border-border p-1.5 text-secondary hover:text-foreground"
                    title={item.isVisible ? "Hide link" : "Show link"}
                  >
                    {item.isVisible ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteItem(item.id)}
                    className="rounded-sm border border-border p-1.5 text-secondary hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-secondary">
            No custom navigation items stored in database yet (default public
            navigation is active). Add items above to customize.
          </div>
        )}
      </div>
    </div>
  );
}
