"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminRole } from "@prisma/client";
import { Check, Loader2, Plus, Trash2 } from "lucide-react";
import { formatReleaseDate } from "@/lib/slug";

export interface AdminUserItem {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export default function UsersManager({
  initialUsers,
  currentUser,
}: {
  initialUsers: AdminUserItem[];
  currentUser: { id: string; role: AdminRole };
}) {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUserItem[]>(initialUsers);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminRole>("EDITOR");
  const [creating, setCreating] = useState(false);

  // Change own password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);
  const [pwDone, setPwDone] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const isSuperAdmin = currentUser.role === "SUPER_ADMIN";

  async function refreshUsers() {
    const res = await fetch("/api/admin/users");
    if (res.ok) {
      const d = (await res.json()) as { users: AdminUserItem[] };
      setUsers(d.users);
    }
    router.refresh();
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to create admin user");
      setName("");
      setEmail("");
      setPassword("");
      await refreshUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create user");
    } finally {
      setCreating(false);
    }
  }

  async function toggleActive(u: AdminUserItem) {
    setError(null);
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to update user");
      return;
    }
    await refreshUsers();
  }

  async function changeRole(u: AdminUserItem, nextRole: AdminRole) {
    setError(null);
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to change role");
      return;
    }
    await refreshUsers();
  }

  async function deleteUser(u: AdminUserItem) {
    if (!window.confirm(`Delete admin user ${u.email}?`)) return;
    setError(null);
    const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to delete user");
      return;
    }
    await refreshUsers();
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setChangingPw(true);
    setPwDone(false);
    setError(null);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to update password");
      setCurrentPassword("");
      setNewPassword("");
      setPwDone(true);
      setTimeout(() => setPwDone(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password change failed");
    } finally {
      setChangingPw(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-border pb-5">
        <p className="timecode text-xs uppercase text-accent">
          SECURITY // ACCESS CONTROL
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
          Admin Users
        </h1>
      </div>

      {error && (
        <div className="rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Own Password */}
      <form
        onSubmit={handleChangePassword}
        className="space-y-4 border border-border bg-background p-6"
      >
        <h2 className="font-display text-lg font-bold">Change Your Password</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input
            type="password"
            required
            placeholder="Current Password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="rounded-sm border border-border px-3 py-2 text-sm"
          />
          <input
            type="password"
            required
            minLength={10}
            placeholder="New Password (min 10 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="rounded-sm border border-border px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={changingPw}
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-primary px-4 py-2 text-xs font-semibold text-background"
          >
            {changingPw ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : pwDone ? (
              <Check className="h-3.5 w-3.5 text-accent" />
            ) : null}
            {pwDone ? "Password Updated" : "Update Password"}
          </button>
        </div>
      </form>

      {isSuperAdmin && (
        <form
          onSubmit={handleCreate}
          className="space-y-4 border border-border bg-background p-6"
        >
          <h2 className="font-display text-lg font-bold">
            Create Admin Account
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-sm border border-border px-3 py-2 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-sm border border-border px-3 py-2 text-sm"
            />
            <input
              type="password"
              required
              minLength={10}
              placeholder="Initial Password (10+ chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-sm border border-border px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as AdminRole)}
                className="flex-1 rounded-sm border border-border bg-background px-2 py-2 text-xs"
              >
                <option value="EDITOR">EDITOR</option>
                <option value="ADMIN">ADMIN</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-4 py-2 text-xs font-semibold text-background"
              >
                {creating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                Add
              </button>
            </div>
          </div>
        </form>
      )}

      {users.length > 0 && (
        <div className="border border-border bg-background">
          <div className="divide-y divide-border">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6"
              >
                <div>
                  <p className="font-semibold text-foreground">
                    {u.name}{" "}
                    {u.id === currentUser.id && (
                      <span className="timecode text-[10px] uppercase text-accent">
                        (You)
                      </span>
                    )}
                  </p>
                  <p className="timecode text-[11px] text-secondary">
                    {u.email} · Last login:{" "}
                    {u.lastLoginAt
                      ? formatReleaseDate(u.lastLoginAt)
                      : "Never"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isSuperAdmin ? (
                    <>
                      <select
                        value={u.role}
                        disabled={u.id === currentUser.id}
                        onChange={(e) =>
                          changeRole(u, e.target.value as AdminRole)
                        }
                        className="timecode rounded-sm border border-border bg-background px-2 py-1 text-[10.5px]"
                      >
                        <option value="EDITOR">EDITOR</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                      </select>
                      <button
                        type="button"
                        disabled={u.id === currentUser.id}
                        onClick={() => toggleActive(u)}
                        className={`timecode rounded-sm border px-2.5 py-1 text-[10px] uppercase ${
                          u.isActive
                            ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                            : "border-red-300 bg-red-50 text-red-800"
                        } disabled:opacity-50`}
                      >
                        {u.isActive ? "Active" : "Disabled"}
                      </button>
                      {u.id !== currentUser.id && (
                        <button
                          type="button"
                          onClick={() => deleteUser(u)}
                          className="rounded-sm border border-border p-1.5 text-secondary hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </>
                  ) : (
                    <span className="timecode rounded-sm border border-border px-2.5 py-1 text-[10px] uppercase">
                      {u.role}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
