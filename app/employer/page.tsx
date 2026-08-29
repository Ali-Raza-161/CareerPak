"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { employerOverview } from "@/lib/api";
import type { Company, Job } from "@/lib/types";

export default function EmployerOverviewPage() {
  const [data, setData] = useState<{
    company: Company | null;
    stats: {
      jobs: number;
      open: number;
      closed: number;
      applicants: number;
      newApplicants: number;
      interviews: number;
    };
    recentJobs: Job[];
  } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    employerOverview()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load overview."));
  }, []);

  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!data) return <p className="text-sm text-muted">Loading overview…</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Hiring overview</h1>
          <p className="text-sm text-muted">
            {data.company ? `${data.company.name} · ${data.company.city}` : "Set up your company to start posting jobs."}
          </p>
        </div>
        <Link href="/employer/jobs/new" className="rounded-[12px] bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">
          Post a job
        </Link>
      </div>
      {!data.company && (
        <div className="rounded-[16px] border border-warning/30 bg-warning/10 p-4 text-sm">
          Complete your company profile first.{" "}
          <Link href="/employer/company" className="font-semibold text-primary">
            Set up company
          </Link>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Open jobs", value: data.stats.open },
          { label: "Applicants", value: data.stats.applicants },
          { label: "New applicants", value: data.stats.newApplicants },
          { label: "Interviews", value: data.stats.interviews },
        ].map((s) => (
          <div key={s.label} className="rounded-[16px] border border-border bg-card p-5 shadow-card">
            <p className="text-sm text-muted">{s.label}</p>
            <p className="mt-1 text-2xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="rounded-[16px] border border-border bg-card p-5 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Recent jobs</h2>
          <Link href="/employer/jobs" className="text-sm font-medium text-primary">
            View all
          </Link>
        </div>
        <ul className="mt-4 divide-y divide-border">
          {data.recentJobs.length === 0 && <li className="py-4 text-sm text-muted">No jobs posted yet.</li>}
          {data.recentJobs.map((job) => (
            <li key={job.id} className="flex items-center justify-between py-3 text-sm">
              <Link href={`/employer/jobs/${job.id}`} className="font-medium hover:text-primary">
                {job.title}
                <span className="ml-2 text-muted">{job.city}</span>
              </Link>
              <span className="rounded-full bg-muted-bg px-2.5 py-1 text-xs font-medium capitalize">{job.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
