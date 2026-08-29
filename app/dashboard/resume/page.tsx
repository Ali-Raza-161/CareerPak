"use client";

import { useAuth } from "@/lib/auth-context";

export default function ResumePage() {
  const { user } = useAuth();
  const profile = user!.profile;

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Resume</h1>
          <p className="text-sm text-muted">Print or save as PDF from your browser (Ctrl+P).</p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-[12px] bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Print / Save PDF
        </button>
      </div>

      <article className="resume-sheet mx-auto max-w-[210mm] rounded-[16px] border border-border bg-white p-8 text-slate-900 shadow-card print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="border-b border-slate-200 pb-4">
          <h2 className="text-2xl font-bold">{user!.name}</h2>
          {profile.headline && <p className="mt-1 text-sm text-slate-600">{profile.headline}</p>}
          <p className="mt-2 text-xs text-slate-500">
            {[user!.email, profile.phone, profile.city].filter(Boolean).join(" · ")}
          </p>
        </header>

        {profile.about && (
          <section className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-wide text-blue-600">Summary</h3>
            <p className="mt-2 text-sm leading-6 text-slate-700">{profile.about}</p>
          </section>
        )}

        {profile.skills.length > 0 && (
          <section className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-wide text-blue-600">Skills</h3>
            <p className="mt-2 text-sm text-slate-700">{profile.skills.join(" · ")}</p>
          </section>
        )}

        {profile.experience.length > 0 && (
          <section className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-wide text-blue-600">Experience</h3>
            <ul className="mt-2 space-y-4">
              {profile.experience.map((item) => (
                <li key={item.id}>
                  <p className="text-sm font-semibold">
                    {item.title} · {item.company}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.start} – {item.current ? "Present" : item.end}
                  </p>
                  {item.summary && <p className="mt-1 text-sm text-slate-700">{item.summary}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {profile.education.length > 0 && (
          <section className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-wide text-blue-600">Education</h3>
            <ul className="mt-2 space-y-3">
              {profile.education.map((item) => (
                <li key={item.id}>
                  <p className="text-sm font-semibold">
                    {item.degree}
                    {item.field ? `, ${item.field}` : ""}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.school}
                    {item.year ? ` · ${item.year}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {!profile.about && profile.skills.length === 0 && profile.experience.length === 0 && (
          <p className="mt-6 text-sm text-slate-500">
            Add headline, skills, and experience on your profile, then come back to print a CV.
          </p>
        )}
      </article>
    </div>
  );
}
