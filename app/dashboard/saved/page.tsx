"use client";

import { useAuth } from "@/lib/auth-context";
import { JobCard } from "@/components/jobs/JobCard";
import { useJobs } from "@/lib/use-jobs";

export default function SavedJobsPage() {
  const { savedJobIds } = useAuth();
  const jobs = useJobs();
  const saved = jobs.filter((j) => savedJobIds.includes(j.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Saved jobs</h1>
        <p className="text-sm text-muted">Saved jobs stay on your CareerPak account.</p>
      </div>
      {saved.length === 0 ? (
        <p className="rounded-[16px] border border-dashed border-border p-10 text-center text-sm text-muted">
          No saved jobs yet. Open a listing and tap Save.
        </p>
      ) : (
        <div className="grid gap-4">
          {saved.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
