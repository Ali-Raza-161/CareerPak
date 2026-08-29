"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminCompanies, patchAdminCompany } from "@/lib/api";
import type { Company } from "@/lib/types";

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [error, setError] = useState("");

  function load() {
    adminCompanies()
      .then((data) => setCompanies(data.companies))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load companies."));
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Companies</h1>
        <p className="text-sm text-muted">Toggle the verified employer badge.</p>
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      <div className="grid gap-3">
        {companies.map((c) => (
          <div key={c.id} className="flex items-center justify-between rounded-[16px] border border-border bg-card p-4 shadow-card">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-[12px] text-xs font-bold text-white" style={{ backgroundColor: c.color }}>
                {c.initials}
              </span>
              <div>
                <Link href={`/companies/${c.slug}`} className="font-semibold hover:text-primary">
                  {c.name}
                </Link>
                <p className="text-xs text-muted">
                  {c.industry} · {c.city}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                await patchAdminCompany(c.id, { verified: !c.verified });
                load();
              }}
              className={`rounded-[12px] px-3 py-1.5 text-xs font-semibold ${
                c.verified ? "bg-success/15 text-success" : "border border-border"
              }`}
            >
              {c.verified ? "Verified" : "Mark verified"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
