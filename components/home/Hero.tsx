"use client";

import { useRouter } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { useState } from "react";
import { CITIES } from "@/lib/mock-data";

export function Hero() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (city) params.set("city", city);
    router.push(`/jobs${params.toString() ? `?${params}` : ""}`);
  }

  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(37,99,235,0.16),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(20,184,166,0.12),_transparent_46%)]" />
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary">
          Pakistan’s job portal
        </p>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
          Find your next role in government, banking, IT, and internships.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">
          Search thousands of openings across Karachi, Lahore, Islamabad, and more — then apply in one click.
        </p>

        <form
          onSubmit={onSubmit}
          className="mt-8 grid gap-3 rounded-[16px] border border-border bg-card/80 p-3 shadow-card backdrop-blur-xl sm:grid-cols-[1fr_200px_auto]"
        >
          <label className="flex items-center gap-2 rounded-[12px] bg-muted-bg/70 px-3 py-3">
            <Search className="h-4 w-4 text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Job title, keyword, or company"
              className="w-full bg-transparent text-sm outline-none"
            />
          </label>
          <label className="flex items-center gap-2 rounded-[12px] bg-muted-bg/70 px-3 py-3">
            <MapPin className="h-4 w-4 text-muted" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-transparent text-sm outline-none"
            >
              <option value="">All cities</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="rounded-[12px] bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Search jobs
          </button>
        </form>
      </div>
    </section>
  );
}
