"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { closeJobRequest, employerJobs, renewJobRequest } from "@/lib/api";
import type { Job } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function EmployerJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState("");

  function load() {
    employerJobs()
      .then((data) => setJobs(data.jobs))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load jobs."));
  }

  useEffect(() => {
    load();
  }, []);

  async function closeJob(id: string) {
    await closeJobRequest(id);
    load();
  }

  async function renew(id: string) {
    await renewJobRequest(id);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Posted jobs</h1>
          <p className="text-sm text-muted">Edit, close, or renew listings and review applicants.</p>
        </div>
        <Link href="/employer/jobs/new" className="rounded-[12px] bg-primary px-4 py-2.5 text-sm font-semibold text-white">
          Post a job
        </Link>
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      <div className="overflow-hidden rounded-[16px] border border-border bg-card shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted-bg text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Job</th>
              <th className="px-4 py-3">Posted</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Applicants</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id} className="border-t border-border">
                <td className="px-4 py-3">
                  <Link href={`/employer/jobs/${job.id}`} className="font-medium hover:text-primary">
                    {job.title}
                  </Link>
                  <p className="text-xs text-muted">{job.city}</p>
                </td>
                <td className="px-4 py-3 text-muted">{formatDate(job.postedAt)}</td>
                <td className="px-4 py-3 capitalize">{job.status}</td>
                <td className="px-4 py-3">{job.applicants ?? 0}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <Link href={`/employer/jobs/${job.id}`} className="text-xs font-semibold text-primary">
                      Manage
                    </Link>
                    {job.status === "open" ? (
                      <button type="button" onClick={() => void closeJob(job.id)} className="text-xs font-medium text-danger">
                        Close
                      </button>
                    ) : (
                      <button type="button" onClick={() => void renew(job.id)} className="text-xs font-medium text-accent">
                        Renew
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {jobs.length === 0 && <p className="p-6 text-center text-sm text-muted">No jobs yet. Post your first opening.</p>}
      </div>
    </div>
  );
}
