import type { MetadataRoute } from "next";
import { fetchCompanies, fetchJobs } from "@/lib/api";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${base}/jobs`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/companies`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/login`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/signup`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.2 },
  ];

  try {
    const [{ jobs }, { companies }] = await Promise.all([fetchJobs(), fetchCompanies()]);
    const jobUrls = jobs.map((job) => ({
      url: `${base}/jobs/${job.slug}`,
      lastModified: new Date(job.postedAt),
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));
    const companyUrls = companies.map((company) => ({
      url: `${base}/companies/${company.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));
    return [...staticRoutes, ...jobUrls, ...companyUrls];
  } catch {
    return staticRoutes;
  }
}
