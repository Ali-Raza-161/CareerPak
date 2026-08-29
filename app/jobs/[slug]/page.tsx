import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JobActions } from "@/components/jobs/JobActions";
import { JobCard } from "@/components/jobs/JobCard";
import { fetchJob } from "@/lib/api";
import {
  CATEGORY_LABEL,
  EXPERIENCE_LABEL,
  JOB_TYPE_LABEL,
  getCompany,
  getJobBySlug,
  jobs,
} from "@/lib/mock-data";
import { daysLeft, formatDate, formatSalary } from "@/lib/utils";
import type { Company, Job, JobType } from "@/lib/types";

export const dynamic = "force-dynamic";

async function loadJob(slug: string): Promise<{
  job: Job;
  company: Company | null;
  related: Job[];
} | null> {
  try {
    const data = await fetchJob(slug);
    return {
      job: data.job,
      company: data.company,
      related: data.related ?? [],
    };
  } catch {
    const job = getJobBySlug(slug);
    if (!job) return null;
    return {
      job,
      company: getCompany(job.companyId) ?? null,
      related: jobs.filter((j) => j.category === job.category && j.id !== job.id).slice(0, 3),
    };
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadJob(slug);
  if (!data) return { title: "Job not found" };
  const { job, company } = data;
  return {
    title: `${job.title} in ${job.city}`,
    description: `${job.title} at ${company?.name} · ${job.city}`,
    openGraph: {
      title: `${job.title} · CareerPak`,
      description: `Apply for ${job.title} at ${company?.name} in ${job.city}.`,
      type: "article",
    },
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await loadJob(slug);
  if (!data) notFound();
  const { job, company, related } = data;
  const employmentType: Record<JobType, string> = {
    "full-time": "FULL_TIME",
    "part-time": "PART_TIME",
    remote: "FULL_TIME",
    internship: "INTERN",
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted: job.postedAt,
    validThrough: job.deadline,
    employmentType: employmentType[job.type],
    hiringOrganization: {
      "@type": "Organization",
      name: company?.name || "CareerPak employer",
      sameAs: company?.website || undefined,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.city,
        addressCountry: "PK",
      },
    },
    ...(job.type === "remote" ? { jobLocationType: "TELECOMMUTE" } : {}),
    ...(job.salaryMin
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: "PKR",
            value: {
              "@type": "QuantitativeValue",
              minValue: job.salaryMin,
              maxValue: job.salaryMax || job.salaryMin,
              unitText: "MONTH",
            },
          },
        }
      : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_320px]">
      <article className="rounded-[16px] border border-border bg-card p-6 shadow-card sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          {CATEGORY_LABEL[job.category]}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{job.title}</h1>
        <p className="mt-2 text-muted">
          {company?.name} · {job.city} · {JOB_TYPE_LABEL[job.type]}
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-muted-bg px-3 py-1">{EXPERIENCE_LABEL[job.experience]}</span>
          <span className="rounded-full bg-muted-bg px-3 py-1">{formatSalary(job.salaryMin, job.salaryMax)}</span>
          <span className="rounded-full bg-muted-bg px-3 py-1">Posted {formatDate(job.postedAt)}</span>
          <span className="rounded-full bg-muted-bg px-3 py-1">{daysLeft(job.deadline)}</span>
        </div>
        <h2 className="mt-8 text-lg font-semibold">About the role</h2>
        <p className="mt-2 text-sm leading-7 text-muted">{job.description}</p>
        <h2 className="mt-8 text-lg font-semibold">Responsibilities</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
          {job.responsibilities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h2 className="mt-8 text-lg font-semibold">Requirements</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
          {job.requirements.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {related.length > 0 && (
          <div className="mt-10">
            <h2 className="mb-4 text-lg font-semibold">Similar jobs</h2>
            <div className="grid gap-4">
              {related.map((j) => (
                <JobCard key={j.id} job={j} />
              ))}
            </div>
          </div>
        )}
      </article>
      <aside className="h-fit space-y-4">
        <div className="rounded-[16px] border border-border bg-card p-5 shadow-card">
          <JobActions jobId={job.id} />
        </div>
        {company && (
          <div className="rounded-[16px] border border-border bg-card p-5 shadow-card">
            <div className="flex items-center gap-3">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-[14px] text-sm font-bold text-white"
                style={{ backgroundColor: company.color }}
              >
                {company.initials}
              </span>
              <div>
                <p className="font-semibold">{company.name}</p>
                <p className="text-xs text-muted">{company.industry}</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-muted">{company.about}</p>
            <Link
              href={`/companies/${company.slug}`}
              className="mt-4 inline-flex text-sm font-semibold text-primary hover:underline"
            >
              View company profile
            </Link>
          </div>
        )}
      </aside>
    </div>
    </>
  );
}
