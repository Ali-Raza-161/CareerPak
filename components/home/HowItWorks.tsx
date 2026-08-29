import { Bell, Search, UserRound } from "lucide-react";

const steps = [
  {
    icon: UserRound,
    title: "Create your profile",
    body: "Add skills, experience, and a CV so you can apply in one click.",
  },
  {
    icon: Search,
    title: "Search & filter",
    body: "Find roles by city, category, salary, and job type across Pakistan.",
  },
  {
    icon: Bell,
    title: "Apply & track",
    body: "Save jobs, apply instantly, and follow status from Applied to Hired.",
  },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h2 className="text-2xl font-bold">How CareerPak works</h2>
      <p className="mt-1 text-sm text-muted">Three steps from browsing to your next offer.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <div key={s.title} className="rounded-[16px] border border-border bg-card p-6 shadow-card">
            <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-primary/10 text-primary">
              <s.icon className="h-5 w-5" />
            </span>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-accent">Step {i + 1}</p>
            <h3 className="mt-1 font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm text-muted">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
