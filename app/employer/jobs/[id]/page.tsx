"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { JobForm, formToPayload } from "@/components/employer/JobForm";
import {
  closeJobRequest,
  employerApplicants,
  employerCompany,
  renewJobRequest,
  updateApplicantRequest,
  updateJobRequest,
} from "@/lib/api";
import { STATUS_LABEL } from "@/lib/mock-data";
import type { Applicant, ApplicationStatus, Company, Job } from "@/lib/types";

const pipeline: ApplicationStatus[] = ["applied", "shortlisted", "interview", "rejected", "hired"];

export default function EmployerJobManagePage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [job, setJob] = useState<Job | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(() => {
    Promise.all([employerApplicants(id), employerCompany()])
      .then(([appData, companyData]) => {
        setJob(appData.job);
        setApplicants(appData.applicants);
        setCompany(companyData.company);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load job."));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(applicantId: string, status: ApplicationStatus) {
    await updateApplicantRequest(applicantId, { status });
    load();
  }

  async function saveNote(applicantId: string, note: string, interviewAt: string) {
    await updateApplicantRequest(applicantId, { note, interviewAt });
    setSaved("Applicant note saved.");
    load();
  }

  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!job) return <p className="text-sm text-muted">Loading job…</p>;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">{job.city}</p>
          <h1 className="text-2xl font-bold">{job.title}</h1>
          <p className="text-sm text-muted">
            {applicants.length} applicants · {job.status}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/jobs/${job.slug}`} className="rounded-[12px] border border-border px-4 py-2 text-sm font-medium">
            View listing
          </Link>
          {job.status === "open" ? (
            <button
              type="button"
              onClick={async () => {
                await closeJobRequest(job.id);
                load();
              }}
              className="rounded-[12px] border border-danger/30 px-4 py-2 text-sm font-medium text-danger"
            >
              Close job
            </button>
          ) : (
            <button
              type="button"
              onClick={async () => {
                await renewJobRequest(job.id);
                load();
              }}
              className="rounded-[12px] bg-accent px-4 py-2 text-sm font-semibold text-white"
            >
              Renew 30 days
            </button>
          )}
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Applicants</h2>
        <div className="grid gap-3">
          {applicants.length === 0 && (
            <p className="rounded-[16px] border border-dashed border-border p-8 text-center text-sm text-muted">
              No applications yet.
            </p>
          )}
          {applicants.map((a) => (
            <article key={a.id} className="rounded-[16px] border border-border bg-card p-5 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{a.seeker?.name ?? "Applicant"}</p>
                  <p className="text-sm text-muted">{a.seeker?.profile.headline}</p>
                  <p className="mt-1 text-xs text-muted">
                    {a.seeker?.email}
                    {a.seeker?.profile.phone ? ` · ${a.seeker.profile.phone}` : ""}
                  </p>
                </div>
                <a
                  href={`mailto:${a.seeker?.email}?subject=${encodeURIComponent(`CareerPak: ${job.title}`)}`}
                  className="text-sm font-semibold text-primary"
                >
                  Email applicant
                </a>
              </div>
              {a.seeker?.profile.skills?.length ? (
                <p className="mt-3 text-xs text-muted">{a.seeker.profile.skills.join(" · ")}</p>
              ) : null}
              <div className="mt-4 flex flex-wrap gap-2">
                {pipeline.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => void setStatus(a.id, status)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      a.status === status ? "bg-primary text-white" : "bg-muted-bg text-muted"
                    }`}
                  >
                    {STATUS_LABEL[status]}
                  </button>
                ))}
              </div>
              <form
                className="mt-4 grid gap-2 sm:grid-cols-[1fr_180px_auto]"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const note = (form.elements.namedItem("note") as HTMLInputElement).value;
                  const interviewAt = (form.elements.namedItem("interviewAt") as HTMLInputElement).value;
                  void saveNote(a.id, note, interviewAt);
                }}
              >
                <input
                  name="note"
                  defaultValue={a.note}
                  placeholder="Internal note"
                  className="rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
                />
                <input
                  name="interviewAt"
                  type="datetime-local"
                  defaultValue={a.interviewAt}
                  className="rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
                />
                <button type="submit" className="rounded-[12px] border border-border px-3 py-2 text-sm font-medium">
                  Save
                </button>
              </form>
            </article>
          ))}
        </div>
        {saved && <p className="mt-2 text-xs text-accent">{saved}</p>}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Edit listing</h2>
        {company && (
          <JobForm
            initial={job}
            submitLabel="Save changes"
            loading={loading}
            onSubmit={async (values) => {
              setLoading(true);
              try {
                const data = await updateJobRequest(job.id, formToPayload(values, company.id));
                setJob(data.job);
                setSaved("Job updated.");
              } catch (err) {
                setError(err instanceof Error ? err.message : "Could not update job.");
              } finally {
                setLoading(false);
              }
            }}
          />
        )}
      </section>
    </div>
  );
}
