"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { JobCard } from "@/components/jobs/JobCard";
import { STATUS_LABEL } from "@/lib/mock-data";
import { matchJobsToProfile } from "@/lib/match-jobs";
import { useJobs } from "@/lib/use-jobs";

export default function DashboardOverview() {
  const { user, applications, savedJobIds } = useAuth();
  const jobs = useJobs();
  const profile = user?.profile;
  const completeness = Math.round(
    [
      profile?.headline,
      profile?.about,
      (profile?.skills.length ?? 0) > 0,
      (profile?.experience.length ?? 0) > 0,
      (profile?.education.length ?? 0) > 0,
      profile?.cvFileName,
    ].filter(Boolean).length / 6 * 100,
  );

  const counts = {
    applied: applications.filter((a) => a.status === "applied").length,
    interview: applications.filter((a) => a.status === "interview").length,
    saved: savedJobIds.length,
  };

  const recommended = profile ? matchJobsToProfile(profile, jobs, 4) : [];
  const recent = applications.slice(0, 4);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Overview</h1>
        <p className="text-sm text-muted">Your applications, saved jobs, and profile health.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Profile complete", value: `${completeness}%` },
          { label: "Applications", value: applications.length },
          { label: "Interviews", value: counts.interview },
          { label: "Saved jobs", value: counts.saved },
        ].map((s) => (
          <div key={s.label} className="rounded-[16px] border border-border bg-card p-5 shadow-card">
            <p className="text-sm text-muted">{s.label}</p>
            <p className="mt-1 text-2xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="rounded-[16px] border border-border bg-card p-5 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Recent applications</h2>
          <Link href="/dashboard/applications" className="text-sm font-medium text-primary">
            View all
          </Link>
        </div>
        <ul className="mt-4 divide-y divide-border">
          {recent.length === 0 && <li className="py-4 text-sm text-muted">No applications yet.</li>}
          {recent.map((app) => {
            const job = jobs.find((j) => j.id === app.jobId);
            return (
              <li key={app.id} className="flex items-center justify-between py-3 text-sm">
                <span>
                  {job?.title}
                  <span className="ml-2 text-muted">{job?.city}</span>
                </span>
                <span className="rounded-full bg-muted-bg px-2.5 py-1 text-xs font-medium">
                  {STATUS_LABEL[app.status]}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <div>
        <h2 className="mb-1 font-semibold">Jobs matching your CV</h2>
        <p className="mb-4 text-sm text-muted">
          {profile?.cvFileName
            ? `Matched from ${profile.cvFileName} and your skills.`
            : "Upload a CV on your profile to improve these matches."}
        </p>
        {recommended.length === 0 ? (
          <p className="rounded-[16px] border border-dashed border-border p-8 text-center text-sm text-muted">
            Add skills or upload a CV to see similar jobs.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {recommended.map((m) => (
              <JobCard key={m.job.id} job={m.job} matchPercent={m.percent} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
