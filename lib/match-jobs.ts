import type { Job, SeekerProfile } from "./types";

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/i, "")
    .split(/[^a-z0-9+#]+/)
    .filter((t) => t.length > 2);
}

function profileTokens(profile: SeekerProfile) {
  const blob = [
    profile.headline,
    profile.about,
    profile.city,
    profile.cvFileName ?? "",
    ...profile.skills,
    ...profile.experience.flatMap((e) => [e.title, e.company, e.summary]),
    ...profile.education.flatMap((e) => [e.degree, e.field, e.school]),
  ].join(" ");
  return new Set(tokenize(blob));
}

function jobTokens(job: Job) {
  return tokenize(
    [job.title, job.city, job.category, job.type, ...job.tags, job.description, ...job.requirements].join(" "),
  );
}

const CATEGORY_HINTS: Record<string, string[]> = {
  it: ["software", "engineer", "developer", "react", "node", "typescript", "javascript", "python", "java", "fullstack", "frontend", "backend", "devops", "data", "analyst"],
  government: ["fpsc", "ppsc", "css", "government", "public", "officer", "clerk", "director", "inspector", "customs", "research"],
  banking: ["bank", "banking", "credit", "finance", "islamic", "relationship", "branch"],
  internship: ["intern", "internship", "fresh", "graduate", "student"],
  healthcare: ["nurse", "nursing", "hospital", "health", "medical"],
  education: ["teacher", "lecturer", "education", "school", "university"],
};

export type JobMatch = {
  job: Job;
  score: number;
  percent: number;
  reasons: string[];
};

export function matchJobsToProfile(profile: SeekerProfile, jobs: Job[], limit = 6): JobMatch[] {
  const tokens = profileTokens(profile);
  const hasCv = Boolean(profile.cvFileName);
  if (tokens.size === 0 && !hasCv) return [];

  const ranked = jobs.map((job) => {
    const hay = jobTokens(job);
    let score = 0;
    const reasons: string[] = [];

    const skillHits = profile.skills.filter((s) =>
      hay.some((h) => h.includes(s.toLowerCase()) || s.toLowerCase().includes(h)),
    );
    if (skillHits.length) {
      score += skillHits.length * 12;
      reasons.push(`Skills: ${skillHits.slice(0, 3).join(", ")}`);
    }

    let tokenHits = 0;
    tokens.forEach((t) => {
      if (hay.includes(t)) tokenHits += 1;
    });
    score += tokenHits * 3;

    const hints = CATEGORY_HINTS[job.category] ?? [];
    const categoryHit = hints.some((h) => tokens.has(h));
    if (categoryHit) {
      score += 10;
      reasons.push(`Matches your ${job.category === "it" ? "tech" : job.category} background`);
    }

    if (profile.city && job.city === profile.city) {
      score += 8;
      reasons.push(`Same city: ${job.city}`);
    }

    if (hasCv) score += 4;

    if (!reasons.length && score > 0) reasons.push("Similar to your profile");

    return { job, score, reasons };
  });

  const max = Math.max(...ranked.map((r) => r.score), 1);
  return ranked
    .filter((r) => r.score > 6)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => ({
      ...r,
      percent: Math.min(99, Math.max(55, Math.round((r.score / max) * 100))),
    }));
}

export function inferSkillsFromCvName(fileName: string, existing: string[]) {
  const tokens = tokenize(fileName);
  const extras: string[] = [];
  const map: Record<string, string> = {
    software: "Software",
    engineer: "Engineering",
    developer: "Development",
    react: "React",
    node: "Node.js",
    python: "Python",
    java: "Java",
    data: "Data Analysis",
    bank: "Banking",
    finance: "Finance",
    nurse: "Nursing",
    teacher: "Teaching",
    computer: "MS Office",
    intern: "Internship",
  };
  tokens.forEach((t) => {
    const skill = map[t];
    if (skill && !existing.some((s) => s.toLowerCase() === skill.toLowerCase())) extras.push(skill);
  });
  return extras;
}

export function latestGovernmentJobs(jobs: Job[]) {
  return jobs
    .filter((j) => j.category === "government")
    .sort((a, b) => b.postedAt.localeCompare(a.postedAt));
}
