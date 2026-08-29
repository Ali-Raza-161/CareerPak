import Link from "next/link";
import { Building2, GraduationCap, Landmark, Laptop, Stethoscope, University } from "lucide-react";
import { CATEGORIES } from "@/lib/mock-data";

const icons = {
  government: Landmark,
  banking: Building2,
  it: Laptop,
  internship: GraduationCap,
  healthcare: Stethoscope,
  education: University,
};

export function Categories() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Browse by category</h2>
          <p className="mt-1 text-sm text-muted">Government, banking, IT, internships, and more across Pakistan.</p>
        </div>
        <Link href="/jobs" className="text-sm font-semibold text-primary hover:underline">
          View all jobs
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.filter((c) => c.core).map((c) => {
          const Icon = icons[c.id];
          return (
            <Link
              key={c.id}
              href={`/jobs?category=${c.id}`}
              className="rounded-[16px] border border-border bg-card p-5 shadow-card transition hover:-translate-y-0.5 hover:border-primary/30"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold">{c.name}</h3>
              <p className="mt-1 text-sm text-muted">{c.description}</p>
              <p className="mt-3 text-xs font-medium text-accent">{c.jobs.toLocaleString()} openings</p>
            </Link>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {CATEGORIES.filter((c) => !c.core).map((c) => (
          <Link
            key={c.id}
            href={`/jobs?category=${c.id}`}
            className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted hover:border-primary/40 hover:text-primary"
          >
            {c.name}
          </Link>
        ))}
      </div>
    </section>
  );
}
