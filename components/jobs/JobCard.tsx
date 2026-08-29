"use client";

import Link from "next/link";
import { Bookmark, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import type { Job } from "@/lib/types";
import { CATEGORY_LABEL, EXPERIENCE_LABEL, JOB_TYPE_LABEL, getCompany } from "@/lib/mock-data";
import { cn, daysLeft, formatSalary } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";

export function JobCard({ job, matchPercent }: { job: Job; matchPercent?: number }) {
  const company = getCompany(job.companyId);
  const { user, savedJobIds, toggleSave } = useAuth();
  const saved = savedJobIds.includes(job.id);
  const [deadlineLabel, setDeadlineLabel] = useState("");

  useEffect(() => {
    setDeadlineLabel(daysLeft(job.deadline));
  }, [job.deadline]);

  return (
    <article className="group relative rounded-[16px] border border-border bg-card p-5 shadow-card transition hover:-translate-y-0.5 hover:border-primary/30">
      <div className="flex items-start gap-4">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] text-sm font-bold text-white"
          style={{ backgroundColor: company?.color ?? "#2563EB" }}
        >
          {company?.initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link href={`/jobs/${job.slug}`} className="text-base font-semibold hover:text-primary">
                {job.title}
              </Link>
              <p className="mt-0.5 text-sm text-muted">
                <Link href={`/companies/${company?.slug}`} className="hover:text-primary">
                  {company?.name}
                </Link>
              </p>
            </div>
            {user?.role === "seeker" && (
              <button
                type="button"
                onClick={() => toggleSave(job.id)}
                className={cn(
                  "rounded-[12px] border border-border p-2 text-muted hover:text-primary",
                  saved && "border-primary/40 bg-primary/5 text-primary",
                )}
                aria-label={saved ? "Unsave job" : "Save job"}
              >
                <Bookmark className={cn("h-4 w-4", saved && "fill-current")} />
              </button>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1 rounded-full bg-muted-bg px-2.5 py-1">
              <MapPin className="h-3 w-3" />
              {job.city}
            </span>
            <span className="rounded-full bg-muted-bg px-2.5 py-1">{JOB_TYPE_LABEL[job.type]}</span>
            <span className="rounded-full bg-muted-bg px-2.5 py-1">{CATEGORY_LABEL[job.category]}</span>
            <span className="rounded-full bg-muted-bg px-2.5 py-1">{EXPERIENCE_LABEL[job.experience]}</span>
            {job.category === "government" && job.postedAt >= "2026-08-28" && (
              <span className="rounded-full bg-danger/10 px-2.5 py-1 font-semibold text-danger">Live</span>
            )}
            {matchPercent != null && (
              <span className="rounded-full bg-accent/10 px-2.5 py-1 font-semibold text-accent">
                {matchPercent}% match
              </span>
            )}
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-foreground">{formatSalary(job.salaryMin, job.salaryMax)}</p>
            <p className="text-xs text-muted">{deadlineLabel}</p>
          </div>
        </div>
      </div>
    </article>
  );
}
