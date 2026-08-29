"use client";

import { useEffect, useState } from "react";
import { adminAnnouncements, createAnnouncement, patchAnnouncement } from "@/lib/api";
import type { Announcement } from "@/lib/types";

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");

  function load() {
    adminAnnouncements()
      .then((data) => setItems(data.announcements))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load announcements."));
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Announcements</h1>
        <p className="text-sm text-muted">Shown as a banner on the CareerPak homepage.</p>
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      <form
        className="space-y-3 rounded-[16px] border border-border bg-card p-5 shadow-card"
        onSubmit={async (e) => {
          e.preventDefault();
          await createAnnouncement({ title, body });
          setTitle("");
          setBody("");
          load();
        }}
      >
        <input
          required
          minLength={3}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
        />
        <textarea
          required
          minLength={8}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Message"
          rows={3}
          className="w-full rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-[12px] bg-primary px-4 py-2 text-sm font-semibold text-white">
          Publish
        </button>
      </form>
      <div className="grid gap-3">
        {items.map((a) => (
          <div key={a.id} className="flex items-start justify-between gap-3 rounded-[16px] border border-border bg-card p-4">
            <div>
              <p className="font-semibold">{a.title}</p>
              <p className="text-sm text-muted">{a.body}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await patchAnnouncement(a.id, { active: !a.active });
                load();
              }}
              className="text-xs font-semibold text-primary"
            >
              {a.active ? "Hide" : "Show"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
