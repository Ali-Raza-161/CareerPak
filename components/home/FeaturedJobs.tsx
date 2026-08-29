"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { JobCard } from "@/components/jobs/JobCard";
import { featuredJobs } from "@/lib/mock-data";
import { fetchJobs } from "@/lib/api";
import type { Job } from "@/lib/types";

export function FeaturedJobs() {
  const [jobs, setJobs] = useState<Job[]>(featuredJobs());

  useEffect(() => {
    fetchJobs({ featured: "true" })
      .then((data) => {
        if (data.jobs.length) setJobs(data.jobs);
      })
      .catch(() => undefined);
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Featured jobs</h2>
          <p className="mt-1 text-sm text-muted">Hand-picked openings from verified employers.</p>
        </div>
        <Link href="/jobs" className="text-sm font-semibold text-primary hover:underline">
          See all
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>
    </section>
  );
}
