"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { CATEGORIES, CATEGORY_LABEL, CITIES } from "@/lib/mock-data";
import type { JobCategory } from "@/lib/types";

export default function AlertsPage() {
  const { alerts, addAlert, toggleAlert, removeAlert } = useAuth();
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState<JobCategory | "all">("all");
  const [city, setCity] = useState<string>("all");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Job alerts</h1>
        <p className="text-sm text-muted">
          Matches show in your notification bell, and a copy is logged as email in the API console.
        </p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!keyword.trim()) return;
          addAlert({ keyword: keyword.trim(), category, city, enabled: true });
          setKeyword("");
        }}
        className="grid gap-3 rounded-[16px] border border-border bg-card p-5 shadow-card sm:grid-cols-4"
      >
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Keyword"
          className="rounded-[12px] border border-border bg-background px-3 py-2 text-sm sm:col-span-1"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as JobCategory | "all")}
          className="rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="all">All cities</option>
          {CITIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button type="submit" className="rounded-[12px] bg-primary text-sm font-semibold text-white">
          Create alert
        </button>
      </form>
      <ul className="space-y-3">
        {alerts.map((a) => (
          <li
            key={a.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-border bg-card p-4 shadow-card"
          >
            <div>
              <p className="font-medium">{a.keyword}</p>
              <p className="text-xs text-muted">
                {a.category === "all" ? "All categories" : CATEGORY_LABEL[a.category]} ·{" "}
                {a.city === "all" ? "All cities" : a.city}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => toggleAlert(a.id)}
                className="rounded-[12px] border border-border px-3 py-1.5 text-xs font-medium"
              >
                {a.enabled ? "On" : "Off"}
              </button>
              <button
                type="button"
                onClick={() => removeAlert(a.id)}
                className="rounded-[12px] border border-danger/30 px-3 py-1.5 text-xs font-medium text-danger"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
        {alerts.length === 0 && (
          <li className="rounded-[16px] border border-dashed border-border p-8 text-center text-sm text-muted">
            No alerts yet.
          </li>
        )}
      </ul>
    </div>
  );
}
