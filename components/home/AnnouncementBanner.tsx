"use client";

import { useEffect, useState } from "react";
import { fetchAnnouncements } from "@/lib/api";
import type { Announcement } from "@/lib/types";

export function AnnouncementBanner() {
  const [items, setItems] = useState<Announcement[]>([]);

  useEffect(() => {
    fetchAnnouncements()
      .then((data) => setItems(data.announcements))
      .catch(() => undefined);
  }, []);

  if (!items.length) return null;
  const item = items[0];

  return (
    <div className="border-b border-accent/20 bg-accent/10">
      <div className="mx-auto max-w-6xl px-4 py-3 text-sm sm:px-6">
        <span className="font-semibold text-accent">{item.title}: </span>
        <span className="text-muted">{item.body}</span>
      </div>
    </div>
  );
}
