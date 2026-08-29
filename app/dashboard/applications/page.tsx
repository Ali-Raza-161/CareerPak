"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { STATUS_LABEL } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import type { ApplicationStatus } from "@/lib/types";
import { useJobs } from "@/lib/use-jobs";

const pipeline: ApplicationStatus[] = ["applied", "shortlisted", "interview", "rejected", "hired"];

export default function ApplicationsPage() {
  const { applications } = useAuth();
  const jobs = useJobs();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Application tracker</h1>
        <p className="text-sm text-muted">Employers update these statuses as they review your application.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {pipeline.map((status) => (
          <div key={status} className="rounded-[16px] border border-border bg-card p-4 text-center shadow-card">
            <p className="text-xl font-bold">{applications.filter((a) => a.status === status).length}</p>
            <p className="text-xs text-muted">{STATUS_LABEL[status]}</p>
          </div>
        ))}
      </div>
      <div className="overflow-hidden rounded-[16px] border border-border bg-card shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted-bg text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Job</th>
              <th className="px-4 py-3">Applied</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => {
              const job = jobs.find((j) => j.id === app.jobId);
              if (!job) return null;
              return (
                <tr key={app.id} className="border-t border-border">
                  <td className="px-4 py-3">
                    <Link href={`/jobs/${job.slug}`} className="font-medium hover:text-primary">
                      {job.title}
                    </Link>
                    <p className="text-xs text-muted">{job.city}</p>
                  </td>
                  <td className="px-4 py-3 text-muted">{formatDate(app.appliedAt)}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-muted-bg px-2.5 py-1 text-xs font-medium">
                      {STATUS_LABEL[app.status]}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {applications.length === 0 && (
          <p className="p-6 text-center text-sm text-muted">You have not applied to any jobs yet.</p>
        )}
      </div>
    </div>
  );
}
