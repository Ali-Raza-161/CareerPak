"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminJobs, patchAdminJob } from "@/lib/api";
import type { Job } from "@/lib/types";

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [moderation, setModeration] = useState("");
  const [error, setError] = useState("");

  function load(next = moderation) {
    adminJobs(next || undefined)
      .then((data) => setJobs(data.jobs))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load jobs."));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Job moderation</h1>
        <p className="text-sm text-muted">Approve, flag, feature, or take listings down.</p>
      </div>
      <select
        value={moderation}
        onChange={(e) => {
          setModeration(e.target.value);
          load(e.target.value);
        }}
        className="rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
      >
        <option value="">All jobs</option>
        <option value="approved">Approved</option>
        <option value="flagged">Flagged</option>
        <option value="pending">Pending</option>
        <option value="rejected">Rejected</option>
      </select>
      {error && <p className="text-sm text-danger">{error}</p>}
      <div className="overflow-hidden rounded-[16px] border border-border bg-card shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted-bg text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Job</th>
              <th className="px-4 py-3">Moderation</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id} className="border-t border-border">
                <td className="px-4 py-3">
                  <Link href={`/jobs/${job.slug}`} className="font-medium hover:text-primary">
                    {job.title}
                  </Link>
                  <p className="text-xs text-muted">
                    {job.city} · {job.status}
                  </p>
                </td>
                <td className="px-4 py-3 capitalize">{job.moderation}</td>
                <td className="px-4 py-3">{job.featured ? "Yes" : "No"}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap justify-end gap-2 text-xs font-medium">
                    <button type="button" className="text-accent" onClick={async () => { await patchAdminJob(job.id, { moderation: "approved", status: "open" }); load(); }}>
                      Approve
                    </button>
                    <button type="button" className="text-warning" onClick={async () => { await patchAdminJob(job.id, { moderation: "flagged" }); load(); }}>
                      Flag
                    </button>
                    <button type="button" className="text-danger" onClick={async () => { await patchAdminJob(job.id, { moderation: "rejected", status: "closed" }); load(); }}>
                      Reject
                    </button>
                    <button type="button" className="text-primary" onClick={async () => { await patchAdminJob(job.id, { featured: !job.featured }); load(); }}>
                      {job.featured ? "Unfeature" : "Feature"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
