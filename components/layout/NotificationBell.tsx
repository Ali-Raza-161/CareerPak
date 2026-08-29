"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { fetchNotifications, markNotificationsRead } from "@/lib/api";
import type { SiteNotification } from "@/lib/types";

export function NotificationBell() {
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<SiteNotification[]>([]);
  const root = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const data = await fetchNotifications();
      setUnread(data.unread);
      setItems(data.notifications);
    } catch {
      /* session may still be loading */
    }
  }, [user]);

  useEffect(() => {
    if (!ready || !user) return;
    void load();
    const timer = setInterval(() => void load(), 20000);
    return () => clearInterval(timer);
  }, [ready, user, load]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!ready || !user) return null;

  async function markOne(id: string) {
    await markNotificationsRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    setUnread((n) => Math.max(0, n - 1));
  }

  async function markAll() {
    await markNotificationsRead();
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnread(0);
  }

  return (
    <div className="relative" ref={root}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-[12px] border border-border hover:bg-muted-bg"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-[16px] border border-border bg-card shadow-card">
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <p className="text-sm font-semibold">Notifications</p>
            {unread > 0 && (
              <button type="button" onClick={() => void markAll()} className="text-xs font-medium text-primary">
                Mark all read
              </button>
            )}
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {items.length === 0 && (
              <li className="px-3 py-8 text-center text-sm text-muted">No notifications yet.</li>
            )}
            {items.map((n) => (
              <li key={n.id} className={n.read ? "bg-card" : "bg-primary/5"}>
                <Link
                  href={n.link || "#"}
                  onClick={() => {
                    if (!n.read) void markOne(n.id);
                    setOpen(false);
                  }}
                  className="block px-3 py-3 hover:bg-muted-bg"
                >
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="mt-0.5 text-xs text-muted">{n.body}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
