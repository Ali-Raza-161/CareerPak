"use client";

import { useEffect, useState } from "react";
import { adminReports, patchAdminReport } from "@/lib/api";
import type { SiteReport } from "@/lib/types";

export default function AdminReportsPage() {
  const [reports, setReports] = useState<SiteReport[]>([]);
  const [error, setError] = useState("");

  function load() {
    adminReports()
      .then((data) => setReports(data.reports))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load reports."));
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-sm text-muted">Complaints from job seekers and employers.</p>
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      <div className="grid gap-3">
        {reports.length === 0 && (
          <p className="rounded-[16px] border border-dashed border-border p-8 text-center text-sm text-muted">
            No reports yet.
          </p>
        )}
        {reports.map((r) => (
          <div key={r.id} className="rounded-[16px] border border-border bg-card p-5 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {r.targetType} · {r.targetId}
                </p>
                <p className="mt-1 text-sm">{r.reason}</p>
              </div>
              <span className="rounded-full bg-muted-bg px-2.5 py-1 text-xs font-medium capitalize">{r.status}</span>
            </div>
            {r.status === "open" && (
              <button
                type="button"
                onClick={async () => {
                  await patchAdminReport(r.id, { status: "resolved" });
                  load();
                }}
                className="mt-3 text-sm font-semibold text-primary"
              >
                Mark resolved
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
