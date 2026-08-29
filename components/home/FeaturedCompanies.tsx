"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { companies as mockCompanies } from "@/lib/mock-data";
import { fetchCompanies } from "@/lib/api";
import type { Company } from "@/lib/types";

export function FeaturedCompanies() {
  const [companies, setCompanies] = useState<Company[]>(mockCompanies);

  useEffect(() => {
    fetchCompanies()
      .then((data) => {
        if (data.companies.length) setCompanies(data.companies);
      })
      .catch(() => undefined);
  }, []);

  return (
    <section className="border-y border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-bold">Featured companies</h2>
        <p className="mt-1 text-sm text-muted">Verified employers hiring across Pakistan.</p>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {companies.map((c) => (
            <Link
              key={c.id}
              href={`/companies/${c.slug}`}
              className="flex items-center gap-3 rounded-[16px] border border-border bg-background p-4 transition hover:border-primary/30"
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] text-xs font-bold text-white"
                style={{ backgroundColor: c.color }}
              >
                {c.initials}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{c.name}</span>
                <span className="block truncate text-xs text-muted">{c.city}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
