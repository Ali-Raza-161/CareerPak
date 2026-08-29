"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, CITIES, EXPERIENCE_LEVELS, JOB_TYPES, jobs as mockJobs } from "@/lib/mock-data";
import { JobCard } from "@/components/jobs/JobCard";
import { fetchJobs } from "@/lib/api";
import type { Job } from "@/lib/types";

const PAGE_SIZE = 6;

type Filters = {
  q: string;
  city: string;
  category: string;
  type: string;
  experience: string;
  salary: string;
};

export function JobsExplorer({ initial }: { initial: Filters }) {
  const router = useRouter();
  const [filters, setFilters] = useState<Filters>(initial);
  const [page, setPage] = useState(1);
  const [list, setList] = useState<Job[]>(mockJobs);

  useEffect(() => {
    fetchJobs({
      q: filters.q,
      city: filters.city,
      category: filters.category,
      type: filters.type,
      experience: filters.experience,
      salary: filters.salary,
    })
      .then((data) => setList(data.jobs))
      .catch(() => setList(mockJobs));
  }, [filters]);

  function update(next: Partial<Filters>) {
    const merged = { ...filters, ...next };
    setFilters(merged);
    setPage(1);
    const params = new URLSearchParams();
    Object.entries(merged).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    router.replace(`/jobs${params.toString() ? `?${params}` : ""}`, { scroll: false });
  }

  const filtered = useMemo(() => {
    if (list !== mockJobs) return list;
    return mockJobs.filter((job) => {
      const hay = `${job.title} ${job.tags.join(" ")} ${job.city}`.toLowerCase();
      if (filters.q && !hay.includes(filters.q.toLowerCase())) return false;
      if (filters.city && job.city !== filters.city) return false;
      if (filters.category && job.category !== filters.category) return false;
      if (filters.type && job.type !== filters.type) return false;
      if (filters.experience && job.experience !== filters.experience) return false;
      if (filters.salary === "50") return (job.salaryMin ?? 0) >= 50000;
      if (filters.salary === "100") return (job.salaryMin ?? 0) >= 100000;
      if (filters.salary === "200") return (job.salaryMin ?? 0) >= 200000;
      return true;
    });
  }, [filters, list]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const slice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[260px_1fr]">
      <aside className="h-fit rounded-[16px] border border-border bg-card p-5 shadow-card">
        <h2 className="font-semibold">Filters</h2>
        <label className="mt-4 block text-xs font-medium text-muted">Keyword</label>
        <input
          value={filters.q}
          onChange={(e) => update({ q: e.target.value })}
          className="mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
          placeholder="Title or skill"
        />
        <label className="mt-4 block text-xs font-medium text-muted">Category</label>
        <select
          value={filters.category}
          onChange={(e) => update({ category: e.target.value })}
          className="mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <label className="mt-4 block text-xs font-medium text-muted">City</label>
        <select
          value={filters.city}
          onChange={(e) => update({ city: e.target.value })}
          className="mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="">All cities</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <label className="mt-4 block text-xs font-medium text-muted">Job type</label>
        <select
          value={filters.type}
          onChange={(e) => update({ type: e.target.value })}
          className="mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="">All types</option>
          {JOB_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
        <label className="mt-4 block text-xs font-medium text-muted">Experience</label>
        <select
          value={filters.experience}
          onChange={(e) => update({ experience: e.target.value })}
          className="mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="">All levels</option>
          {EXPERIENCE_LEVELS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
        <label className="mt-4 block text-xs font-medium text-muted">Minimum salary</label>
        <select
          value={filters.salary}
          onChange={(e) => update({ salary: e.target.value })}
          className="mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="">Any</option>
          <option value="50">PKR 50,000+</option>
          <option value="100">PKR 100,000+</option>
          <option value="200">PKR 200,000+</option>
        </select>
        <button
          type="button"
          onClick={() => {
            setFilters({ q: "", city: "", category: "", type: "", experience: "", salary: "" });
            setPage(1);
            router.replace("/jobs");
          }}
          className="mt-5 w-full rounded-[12px] border border-border py-2 text-sm font-medium hover:bg-muted-bg"
        >
          Clear filters
        </button>
      </aside>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">{filtered.length} jobs</h1>
        </div>
        {slice.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-border p-12 text-center">
            <p className="font-semibold">No jobs match these filters</p>
            <p className="mt-1 text-sm text-muted">Try another city, category, or keyword.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {slice.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
        {totalPages > 1 && (
          <div className="mt-6 flex justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPage(n)}
                className={`h-9 w-9 rounded-[12px] text-sm font-medium ${
                  n === page ? "bg-primary text-white" : "border border-border hover:bg-muted-bg"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
