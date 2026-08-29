"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  Bell,
  Bookmark,
  Briefcase,
  FileText,
  LayoutDashboard,
  LogOut,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  { href: "/dashboard/resume", label: "Resume", icon: FileText },
  { href: "/dashboard/applications", label: "Applications", icon: Briefcase },
  { href: "/dashboard/saved", label: "Saved jobs", icon: Bookmark },
  { href: "/dashboard/alerts", label: "Job alerts", icon: Bell },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, ready, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role === "employer") router.replace("/employer");
    if (user.role === "admin") router.replace("/admin");
  }, [ready, user, router]);

  if (!ready || !user || user.role !== "seeker") {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted">
        Loading dashboard…
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card print:hidden md:flex md:flex-col">
        <Link href="/" className="flex items-center gap-2 px-5 py-5 text-lg font-bold">
          Career<span className="text-primary">Pak</span>
        </Link>
        <nav className="flex-1 space-y-1 px-3">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 rounded-[12px] px-3 py-2.5 text-sm font-medium text-muted hover:bg-muted-bg hover:text-foreground",
                pathname === item.href && "bg-primary/10 text-primary",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => {
            logout();
            router.push("/");
          }}
          className="m-3 flex items-center gap-2 rounded-[12px] px-3 py-2.5 text-sm font-medium text-muted hover:bg-muted-bg"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-card px-4 py-3 print:hidden sm:px-6">
          <div>
            <p className="text-sm font-semibold">{user.name}</p>
            <p className="text-xs text-muted">{user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <Link href="/jobs" className="rounded-[12px] border border-border px-3 py-2 text-sm font-medium hover:bg-muted-bg">
              Browse jobs
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <div className="flex gap-1 overflow-x-auto border-b border-border px-3 py-2 print:hidden md:hidden">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium",
                pathname === item.href ? "bg-primary text-white" : "bg-muted-bg text-muted",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <div className="flex-1 p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
