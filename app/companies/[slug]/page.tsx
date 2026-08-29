import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JobCard } from "@/components/jobs/JobCard";
import { fetchCompany } from "@/lib/api";
import { getCompanyBySlug, getJobsByCompany } from "@/lib/mock-data";
import type { Company, Job } from "@/lib/types";

export const dynamic = "force-dynamic";

async function loadCompany(slug: string): Promise<{ company: Company; jobs: Job[] } | null> {
  try {
    return await fetchCompany(slug);
  } catch {
    const company = getCompanyBySlug(slug);
    if (!company) return null;
    return { company, jobs: getJobsByCompany(company.id) };
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadCompany(slug);
  if (!data) return { title: "Company not found" };
  return {
    title: data.company.name,
    description: data.company.about,
  };
}

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await loadCompany(slug);
  if (!data) notFound();
  const { company, jobs: listings } = data;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="rounded-[16px] border border-border bg-card p-6 shadow-card sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <span
            className="flex h-16 w-16 items-center justify-center rounded-[16px] text-lg font-bold text-white"
            style={{ backgroundColor: company.color }}
          >
            {company.initials}
          </span>
          <div>
            <h1 className="text-3xl font-bold">{company.name}</h1>
            <p className="text-sm text-muted">
              {company.industry} · {company.city} · {company.employees}
            </p>
          </div>
        </div>
        <p className="mt-6 max-w-3xl text-sm leading-7 text-muted">{company.about}</p>
        <a href={company.website} className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
          {company.website.replace("https://", "")}
        </a>
      </div>
      <h2 className="mt-10 text-xl font-bold">Open roles at {company.name}</h2>
      <div className="mt-4 grid gap-4">
        {listings.length === 0 ? (
          <p className="text-sm text-muted">No open roles right now.</p>
        ) : (
          listings.map((job) => <JobCard key={job.id} job={job} />)
        )}
      </div>
    </div>
  );
}
