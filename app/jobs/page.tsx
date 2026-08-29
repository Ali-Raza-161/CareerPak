import type { Metadata } from "next";
import { JobsExplorer } from "@/components/jobs/JobsExplorer";

export const metadata: Metadata = {
  title: "Browse jobs",
  description: "Search government, banking, IT, and internship jobs across Pakistan.",
};

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const pick = (key: string) => (typeof sp[key] === "string" ? sp[key] : "");

  return (
    <JobsExplorer
      initial={{
        q: pick("q"),
        city: pick("city"),
        category: pick("category"),
        type: pick("type"),
        experience: pick("experience"),
        salary: pick("salary"),
      }}
    />
  );
}
