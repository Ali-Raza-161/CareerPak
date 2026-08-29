"use client";

import { useState } from "react";
import { CATEGORIES, CITIES, EXPERIENCE_LEVELS, JOB_TYPES } from "@/lib/mock-data";
import type { Job } from "@/lib/types";

export type JobFormValues = {
  title: string;
  category: string;
  city: string;
  type: string;
  experience: string;
  salaryMin: string;
  salaryMax: string;
  deadline: string;
  description: string;
  requirements: string;
  responsibilities: string;
  tags: string;
};

export function jobToForm(job?: Job): JobFormValues {
  return {
    title: job?.title ?? "",
    category: job?.category ?? "it",
    city: job?.city ?? "Lahore",
    type: job?.type ?? "full-time",
    experience: job?.experience ?? "mid",
    salaryMin: job?.salaryMin ? String(job.salaryMin) : "",
    salaryMax: job?.salaryMax ? String(job.salaryMax) : "",
    deadline: job?.deadline ?? "",
    description: job?.description ?? "",
    requirements: (job?.requirements ?? []).join("\n"),
    responsibilities: (job?.responsibilities ?? []).join("\n"),
    tags: (job?.tags ?? []).join(", "),
  };
}

export function formToPayload(values: JobFormValues, companyId: string) {
  const lines = (text: string) =>
    text
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  return {
    title: values.title.trim(),
    companyId,
    category: values.category,
    city: values.city,
    type: values.type,
    experience: values.experience,
    salaryMin: values.salaryMin ? Number(values.salaryMin) : undefined,
    salaryMax: values.salaryMax ? Number(values.salaryMax) : undefined,
    deadline: values.deadline,
    description: values.description.trim(),
    requirements: lines(values.requirements),
    responsibilities: lines(values.responsibilities),
    tags: values.tags
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

const field = "mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary";

export function JobForm({
  initial,
  submitLabel,
  loading,
  onSubmit,
}: {
  initial?: Job;
  submitLabel: string;
  loading?: boolean;
  onSubmit: (values: JobFormValues) => void;
}) {
  const [values, setValues] = useState<JobFormValues>(jobToForm(initial));

  function set<K extends keyof JobFormValues>(key: K, value: JobFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(values);
      }}
      className="space-y-4 rounded-[16px] border border-border bg-card p-6 shadow-card"
    >
      <label className="block text-sm font-medium">
        Job title
        <input required minLength={3} value={values.title} onChange={(e) => set("title", e.target.value)} className={field} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Category
          <select value={values.category} onChange={(e) => set("category", e.target.value)} className={field}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          City
          <select value={values.city} onChange={(e) => set("city", e.target.value)} className={field}>
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Job type
          <select value={values.type} onChange={(e) => set("type", e.target.value)} className={field}>
            {JOB_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Experience
          <select value={values.experience} onChange={(e) => set("experience", e.target.value)} className={field}>
            {EXPERIENCE_LEVELS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Min salary (PKR)
          <input type="number" value={values.salaryMin} onChange={(e) => set("salaryMin", e.target.value)} className={field} />
        </label>
        <label className="block text-sm font-medium">
          Max salary (PKR)
          <input type="number" value={values.salaryMax} onChange={(e) => set("salaryMax", e.target.value)} className={field} />
        </label>
      </div>
      <label className="block text-sm font-medium">
        Application deadline
        <input required type="date" value={values.deadline} onChange={(e) => set("deadline", e.target.value)} className={field} />
      </label>
      <label className="block text-sm font-medium">
        Description
        <textarea required minLength={20} rows={5} value={values.description} onChange={(e) => set("description", e.target.value)} className={field} />
      </label>
      <label className="block text-sm font-medium">
        Requirements (one per line)
        <textarea rows={4} value={values.requirements} onChange={(e) => set("requirements", e.target.value)} className={field} />
      </label>
      <label className="block text-sm font-medium">
        Responsibilities (one per line)
        <textarea rows={4} value={values.responsibilities} onChange={(e) => set("responsibilities", e.target.value)} className={field} />
      </label>
      <label className="block text-sm font-medium">
        Tags (comma separated)
        <input value={values.tags} onChange={(e) => set("tags", e.target.value)} className={field} placeholder="React, TypeScript" />
      </label>
      <button
        type="submit"
        disabled={loading}
        className="rounded-[12px] bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
      >
        {loading ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
