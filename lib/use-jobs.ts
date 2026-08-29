"use client";

import { useEffect, useState } from "react";
import { fetchJobs } from "./api";
import { jobs as mockJobs } from "./mock-data";
import type { Job } from "./types";

export function useJobs() {
  const [jobs, setJobs] = useState<Job[]>(mockJobs);

  useEffect(() => {
    fetchJobs()
      .then((data) => {
        if (data.jobs.length) setJobs(data.jobs);
      })
      .catch(() => undefined);
  }, []);

  return jobs;
}
