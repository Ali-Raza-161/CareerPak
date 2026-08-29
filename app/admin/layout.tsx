"use client";

import {
  Flag,
  LayoutDashboard,
  Megaphone,
  Users,
  Briefcase,
  Building2,
} from "lucide-react";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";

const nav = [
  { href: "/admin", label: "Analytics", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/jobs", label: "Jobs", icon: Briefcase },
  { href: "/admin/companies", label: "Companies", icon: Building2 },
  { href: "/admin/reports", label: "Reports", icon: Flag },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <WorkspaceShell nav={nav} allow={["admin"]} brand="Admin">
      {children}
    </WorkspaceShell>
  );
}
