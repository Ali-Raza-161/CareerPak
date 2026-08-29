"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { CITIES } from "@/lib/mock-data";
import { useJobs } from "@/lib/use-jobs";
import { inferSkillsFromCvName, matchJobsToProfile } from "@/lib/match-jobs";
import { JobCard } from "@/components/jobs/JobCard";
import type { Education, Experience, SeekerProfile } from "@/lib/types";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const jobs = useJobs();
  const [profile, setProfile] = useState<SeekerProfile>(user!.profile);
  const [skillInput, setSkillInput] = useState("");
  const [saved, setSaved] = useState(false);

  const matches = matchJobsToProfile(profile, jobs, 6);

  function persist(next: SeekerProfile) {
    setProfile(next);
    updateProfile(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function save() {
    persist(profile);
  }

  function onCvUpload(file?: File) {
    if (!file) return;
    const extras = inferSkillsFromCvName(file.name, profile.skills);
    persist({
      ...profile,
      cvFileName: file.name,
      skills: extras.length ? [...profile.skills, ...extras] : profile.skills,
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Profile builder</h1>
        <p className="text-sm text-muted">
          Upload your CV — CareerPak will show jobs similar to your profile right away.
        </p>
      </div>
      <div className="rounded-[16px] border border-border bg-card p-6 shadow-card">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-lg font-bold text-white">
            {user?.name.slice(0, 1)}
          </span>
          <div>
            <p className="font-semibold">{user?.name}</p>
            <p className="text-sm text-muted">{user?.email}</p>
            <a href="/dashboard/resume" className="mt-1 inline-block text-sm font-semibold text-primary hover:underline">
              Preview & print resume
            </a>
          </div>
        </div>
        <label className="mt-6 block text-sm font-medium">
          Headline
          <input
            value={profile.headline}
            onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
            className="mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
          />
        </label>
        <label className="mt-4 block text-sm font-medium">
          City
          <select
            value={profile.city}
            onChange={(e) => setProfile({ ...profile, city: e.target.value })}
            className="mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
          >
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="mt-4 block text-sm font-medium">
          Phone
          <input
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            className="mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
          />
        </label>
        <label className="mt-4 block text-sm font-medium">
          About
          <textarea
            value={profile.about}
            onChange={(e) => setProfile({ ...profile, about: e.target.value })}
            rows={4}
            className="mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
          />
        </label>
        <p className="mt-4 text-sm font-medium">Skills</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {profile.skills.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setProfile({ ...profile, skills: profile.skills.filter((x) => x !== s) })}
              className="rounded-full bg-muted-bg px-3 py-1 text-xs"
            >
              {s} ×
            </button>
          ))}
        </div>
        <form
          className="mt-2 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!skillInput.trim()) return;
            setProfile({ ...profile, skills: [...profile.skills, skillInput.trim()] });
            setSkillInput("");
          }}
        >
          <input
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            placeholder="Add a skill"
            className="flex-1 rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded-[12px] border border-border px-3 text-sm">
            Add
          </button>
        </form>
        <p className="mt-6 text-sm font-medium">Experience</p>
        {profile.experience.map((exp, i) => (
          <div key={exp.id} className="mt-2 grid gap-2 rounded-[12px] border border-border p-3 sm:grid-cols-2">
            <input
              value={exp.title}
              onChange={(e) => {
                const experience = [...profile.experience];
                experience[i] = { ...exp, title: e.target.value };
                setProfile({ ...profile, experience });
              }}
              className="rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
              placeholder="Title"
            />
            <input
              value={exp.company}
              onChange={(e) => {
                const experience = [...profile.experience];
                experience[i] = { ...exp, company: e.target.value };
                setProfile({ ...profile, experience });
              }}
              className="rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
              placeholder="Company"
            />
          </div>
        ))}
        <button
          type="button"
          className="mt-2 text-sm font-medium text-primary"
          onClick={() =>
            setProfile({
              ...profile,
              experience: [
                ...profile.experience,
                {
                  id: `e-${Date.now()}`,
                  company: "",
                  title: "",
                  start: "",
                  end: "",
                  current: false,
                  summary: "",
                } satisfies Experience,
              ],
            })
          }
        >
          + Add experience
        </button>
        <p className="mt-6 text-sm font-medium">Education</p>
        {profile.education.map((ed, i) => (
          <div key={ed.id} className="mt-2 grid gap-2 rounded-[12px] border border-border p-3 sm:grid-cols-2">
            <input
              value={ed.school}
              onChange={(e) => {
                const education = [...profile.education];
                education[i] = { ...ed, school: e.target.value };
                setProfile({ ...profile, education });
              }}
              className="rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
              placeholder="School"
            />
            <input
              value={`${ed.degree} ${ed.field}`.trim()}
              onChange={(e) => {
                const education = [...profile.education];
                education[i] = { ...ed, field: e.target.value };
                setProfile({ ...profile, education });
              }}
              className="rounded-[12px] border border-border bg-background px-3 py-2 text-sm"
              placeholder="Degree / field"
            />
          </div>
        ))}
        <button
          type="button"
          className="mt-2 text-sm font-medium text-primary"
          onClick={() =>
            setProfile({
              ...profile,
              education: [
                ...profile.education,
                { id: `ed-${Date.now()}`, school: "", degree: "", field: "", year: "" } satisfies Education,
              ],
            })
          }
        >
          + Add education
        </button>
        <label className="mt-6 block text-sm font-medium">
          CV / resume
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            className="mt-1 block w-full text-sm"
            onChange={(e) => onCvUpload(e.target.files?.[0])}
          />
          {profile.cvFileName && (
            <p className="mt-1 text-xs text-success">Attached: {profile.cvFileName} — matching jobs updated below.</p>
          )}
        </label>
        <button
          type="button"
          onClick={save}
          className="mt-6 rounded-[12px] bg-primary px-5 py-2.5 text-sm font-semibold text-white"
        >
          Save profile
        </button>
        {saved && <p className="mt-2 text-sm text-success">Profile saved.</p>}
      </div>

      <div>
        <h2 className="text-lg font-bold">Jobs matching your CV</h2>
        <p className="mt-1 text-sm text-muted">
          Based on your skills, city, headline, and uploaded resume.
        </p>
        {matches.length === 0 ? (
          <p className="mt-4 rounded-[16px] border border-dashed border-border p-8 text-center text-sm text-muted">
            Add skills or upload a CV to see similar openings.
          </p>
        ) : (
          <div className="mt-4 grid gap-4">
            {matches.map((m) => (
              <div key={m.job.id}>
                <JobCard job={m.job} matchPercent={m.percent} />
                {m.reasons[0] && <p className="mt-1 px-1 text-xs text-muted">{m.reasons[0]}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
