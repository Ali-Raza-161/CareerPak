"use client";

import { useEffect, useState } from "react";
import { adminUsers, deleteAdminUser, patchAdminUser } from "@/lib/api";
import type { SessionUser } from "@/lib/types";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<SessionUser[]>([]);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");

  function load(nextQ = q, nextRole = role) {
    adminUsers({ q: nextQ, role: nextRole })
      .then((data) => setUsers(data.users))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load users."));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">User management</h1>
        <p className="text-sm text-muted">Search, suspend, or remove accounts.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
          placeholder="Name or email"
          className="rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
        />
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            load(q, e.target.value);
          }}
          className="rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="">All roles</option>
          <option value="seeker">Seekers</option>
          <option value="employer">Employers</option>
          <option value="admin">Admins</option>
        </select>
        <button type="button" onClick={() => load()} className="rounded-[12px] bg-primary px-4 py-2 text-sm font-semibold text-white">
          Search
        </button>
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      <div className="overflow-hidden rounded-[16px] border border-border bg-card shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted-bg text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-border">
                <td className="px-4 py-3">
                  <p className="font-medium">{u.name}</p>
                  <p className="text-xs text-muted">{u.email}</p>
                </td>
                <td className="px-4 py-3 capitalize">{u.role}</td>
                <td className="px-4 py-3 capitalize">{u.status ?? "active"}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await patchAdminUser(u.id, {
                          status: u.status === "suspended" ? "active" : "suspended",
                        });
                        load();
                      }}
                      className="text-xs font-medium text-warning"
                    >
                      {u.status === "suspended" ? "Activate" : "Suspend"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm(`Delete ${u.email}?`)) return;
                        await deleteAdminUser(u.id);
                        load();
                      }}
                      className="text-xs font-medium text-danger"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
