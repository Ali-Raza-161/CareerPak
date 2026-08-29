import { Briefcase, Building2, Users } from "lucide-react";

const stats = [
  { label: "Active jobs", value: "4,800+", icon: Briefcase },
  { label: "Companies hiring", value: "620+", icon: Building2 },
  { label: "Job seekers", value: "38k+", icon: Users },
];

export function StatsBar() {
  return (
    <section className="border-y border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6">
        {stats.map((s) => (
          <div key={s.label} className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-accent/10 text-accent">
              <s.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xl font-bold">{s.value}</p>
              <p className="text-sm text-muted">{s.label}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
