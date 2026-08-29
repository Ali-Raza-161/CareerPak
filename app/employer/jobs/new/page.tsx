"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { JobForm, formToPayload } from "@/components/employer/JobForm";
import { createJobRequest, employerCompany } from "@/lib/api";
import type { Company } from "@/lib/types";

export default function NewJobPage() {
  const router = useRouter();
  const [company, setCompany] = useState<Company | null | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    employerCompany()
      .then((data) => setCompany(data.company))
      .catch(() => setCompany(null));
  }, []);

  if (company === undefined) return <p className="text-sm text-muted">Loading…</p>;

  if (!company) {
    return (
      <div className="rounded-[16px] border border-border bg-card p-6 text-sm">
        <p className="font-semibold">Company profile required</p>
        <p className="mt-1 text-muted">Set up your company before you can post jobs.</p>
        <button
          type="button"
          onClick={() => router.push("/employer/company")}
          className="mt-4 rounded-[12px] bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          Company profile
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Post a job</h1>
        <p className="text-sm text-muted">This listing goes live under {company.name}.</p>
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      <JobForm
        submitLabel="Publish job"
        loading={loading}
        onSubmit={async (values) => {
          setLoading(true);
          setError("");
          try {
            const data = await createJobRequest(formToPayload(values, company.id));
            router.push(`/employer/jobs/${data.job.id}`);
          } catch (err) {
            setError(err instanceof Error ? err.message : "Could not post job.");
            setLoading(false);
          }
        }}
      />
    </div>
  );
}
