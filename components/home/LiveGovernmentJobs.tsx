"use client";

import Link from "next/link";
import { Landmark } from "lucide-react";
import { jobs } from "@/lib/mock-data";
import { latestGovernmentJobs } from "@/lib/match-jobs";
import { JobCard } from "@/components/jobs/JobCard";
import { fetchJobs } from "@/lib/api";
import type { Job } from "@/lib/types";
import { useEffect, useState } from "react";

export function LiveGovernmentJobs() {
  const [latest, setLatest] = useState<Job[]>(latestGovernmentJobs(jobs).slice(0, 4));

  useEffect(() => {
    fetchJobs({ category: "government" })
      .then((data) => {
        if (data.jobs.length) setLatest(latestGovernmentJobs(data.jobs).slice(0, 4));
      })
      .catch(() => undefined);
  }, []);

  return (
    <section className="border-y border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-danger">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-danger opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-danger" />
              </span>
              Live government feed
            </p>
            <h2 className="flex items-center gap-2 text-2xl font-bold">
              <Landmark className="h-6 w-6 text-primary" />
              Government jobs — as they are posted
            </h2>
            <p className="mt-1 text-sm text-muted">
              FPSC, PPSC, and federal openings show here as soon as they go live on CareerPak.
            </p>
          </div>
          <Link href="/jobs?category=government" className="text-sm font-semibold text-primary hover:underline">
            All government jobs
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {latest.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </div>
    </section>
  );
}
