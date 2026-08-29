"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Briefcase, Menu, Search, X } from "lucide-react";
import { useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { NotificationBell } from "./NotificationBell";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, ready } = useAuth();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const hideChrome =
    pathname.startsWith("/dashboard") || pathname.startsWith("/employer") || pathname.startsWith("/admin");

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    const query = q.trim();
    router.push(query ? `/jobs?q=${encodeURIComponent(query)}` : "/jobs");
    setOpen(false);
  }

  if (hideChrome) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 glass">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-primary text-white shadow-card">
            <Briefcase className="h-4 w-4" />
          </span>
          <span className="text-lg font-bold tracking-tight">
            Career<span className="text-primary">Pak</span>
          </span>
        </Link>

        <form onSubmit={onSearch} className="hidden md:flex flex-1 max-w-md">
          <div className="flex w-full items-center gap-2 rounded-[12px] border border-border bg-card px-3 py-2 shadow-sm">
            <Search className="h-4 w-4 text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Job title, keyword, company…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
            />
          </div>
        </form>

        <nav className="ml-auto hidden items-center gap-1 md:flex">
          <Link
            href="/jobs"
            className={cn(
              "rounded-[12px] px-3 py-2 text-sm font-medium text-muted hover:bg-muted-bg hover:text-foreground",
              pathname.startsWith("/jobs") && "bg-muted-bg text-foreground",
            )}
          >
            Jobs
          </Link>
          <Link
            href="/signup?role=employer"
            className="rounded-[12px] px-3 py-2 text-sm font-medium text-muted hover:bg-muted-bg hover:text-foreground"
          >
            For Employers
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-2">
          <ThemeToggle />
          {ready && user ? (
            <>
              <NotificationBell />
              <Link
                href={user.role === "admin" ? "/admin" : user.role === "employer" ? "/employer" : "/dashboard"}
                className="hidden sm:inline-flex rounded-[12px] bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={logout}
                className="hidden sm:inline-flex rounded-[12px] border border-border px-3 py-2 text-sm font-medium hover:bg-muted-bg"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-flex rounded-[12px] px-3 py-2 text-sm font-medium hover:bg-muted-bg"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="hidden sm:inline-flex rounded-[12px] bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                Sign up
              </Link>
            </>
          )}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] border border-border md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-card px-4 py-4 md:hidden">
          <form onSubmit={onSearch} className="mb-3">
            <div className="flex items-center gap-2 rounded-[12px] border border-border px-3 py-2">
              <Search className="h-4 w-4 text-muted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search jobs…"
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </form>
          <div className="flex flex-col gap-1">
            <Link href="/jobs" onClick={() => setOpen(false)} className="rounded-[12px] px-3 py-2 text-sm font-medium hover:bg-muted-bg">
              Jobs
            </Link>
            <Link href="/signup?role=employer" onClick={() => setOpen(false)} className="rounded-[12px] px-3 py-2 text-sm font-medium hover:bg-muted-bg">
              For Employers
            </Link>
            {user ? (
              <>
                <Link
                  href={user.role === "admin" ? "/admin" : user.role === "employer" ? "/employer" : "/dashboard"}
                  onClick={() => setOpen(false)}
                  className="rounded-[12px] px-3 py-2 text-sm font-medium hover:bg-muted-bg"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                  className="rounded-[12px] px-3 py-2 text-left text-sm font-medium hover:bg-muted-bg"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className="rounded-[12px] px-3 py-2 text-sm font-medium hover:bg-muted-bg">
                  Log in
                </Link>
                <Link href="/signup" onClick={() => setOpen(false)} className="rounded-[12px] bg-primary px-3 py-2 text-center text-sm font-semibold text-white">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
