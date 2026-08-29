"use client";

import { Briefcase, Building2, LayoutDashboard, PlusCircle } from "lucide-react";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";

const nav = [
  { href: "/employer", label: "Overview", icon: LayoutDashboard },
  { href: "/employer/jobs", label: "Jobs", icon: Briefcase },
  { href: "/employer/jobs/new", label: "Post a job", icon: PlusCircle },
  { href: "/employer/company", label: "Company", icon: Building2 },
];

export default function EmployerLayout({ children }: { children: React.ReactNode }) {
  return (
    <WorkspaceShell nav={nav} allow={["employer"]} brand="Employer">
      {children}
    </WorkspaceShell>
  );
}
