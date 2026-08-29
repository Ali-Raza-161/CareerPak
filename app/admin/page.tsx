"use client";

import { useEffect, useState } from "react";
import { adminStats } from "@/lib/api";

type Activity = {
  applications: { id: string; seeker: string; job: string; status: string; at?: string }[];
  jobs: { id: string; title: string; city: string; status: string; at?: string }[];
};

export default function AdminHomePage() {
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [activity, setActivity] = useState<Activity | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminStats()
      .then((data) => {
        setStats(data.stats);
        setActivity(data.activity ?? { applications: [], jobs: [] });
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load stats."));
  }, []);

  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!stats) return <p className="text-sm text-muted">Loading analytics…</p>;

  const cards = [
    { label: "Users", value: stats.users },
    { label: "Job seekers", value: stats.seekers },
    { label: "Employers", value: stats.employers },
    { label: "Jobs", value: stats.jobs },
    { label: "Open jobs", value: stats.openJobs },
    { label: "Flagged jobs", value: stats.flagged },
    { label: "Applications", value: stats.applications },
    { label: "Open reports", value: stats.openReports },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Site analytics</h1>
        <p className="text-sm text-muted">Users, listings, applications, and recent activity.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((s) => (
          <div key={s.label} className="rounded-[16px] border border-border bg-card p-5 shadow-card">
            <p className="text-sm text-muted">{s.label}</p>
            <p className="mt-1 text-2xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-[16px] border border-border bg-card p-5 shadow-card">
          <h2 className="text-sm font-semibold">Recent applications</h2>
          <ul className="mt-3 space-y-3">
            {(activity?.applications ?? []).map((a) => (
              <li key={a.id} className="text-sm">
                <p className="font-medium">{a.seeker}</p>
                <p className="text-xs text-muted">
                  {a.job} · {a.status}
                </p>
              </li>
            ))}
            {(activity?.applications.length ?? 0) === 0 && (
              <li className="text-sm text-muted">No applications yet.</li>
            )}
          </ul>
        </section>
        <section className="rounded-[16px] border border-border bg-card p-5 shadow-card">
          <h2 className="text-sm font-semibold">Recent jobs</h2>
          <ul className="mt-3 space-y-3">
            {(activity?.jobs ?? []).map((j) => (
              <li key={j.id} className="text-sm">
                <p className="font-medium">{j.title}</p>
                <p className="text-xs text-muted">
                  {j.city} · {j.status}
                </p>
              </li>
            ))}
            {(activity?.jobs.length ?? 0) === 0 && <li className="text-sm text-muted">No jobs yet.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
