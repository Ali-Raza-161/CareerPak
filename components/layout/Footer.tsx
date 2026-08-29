"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase } from "lucide-react";
import { CATEGORIES, CITIES } from "@/lib/mock-data";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/employer") || pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-auto border-t border-border bg-card print:hidden">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-1">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-primary text-white">
              <Briefcase className="h-4 w-4" />
            </span>
            <span className="text-lg font-bold">
              Career<span className="text-primary">Pak</span>
            </span>
          </Link>
          <p className="mt-3 text-sm leading-6 text-muted">
            Pakistan’s modern job portal for government, banking, IT, and internship roles.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Categories</h3>
          <ul className="mt-3 space-y-2">
            {CATEGORIES.filter((c) => c.core).map((c) => (
              <li key={c.id}>
                <Link href={`/jobs?category=${c.id}`} className="text-sm text-muted hover:text-primary">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Cities</h3>
          <ul className="mt-3 space-y-2">
            {CITIES.slice(0, 6).map((city) => (
              <li key={city}>
                <Link href={`/jobs?city=${city}`} className="text-sm text-muted hover:text-primary">
                  {city}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">CareerPak</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>
              <Link href="/signup" className="hover:text-primary">
                Create account
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-primary">
                Log in
              </Link>
            </li>
            <li>
              <Link href="/signup?role=employer" className="hover:text-primary">
                Post a job
              </Link>
            </li>
            <li>
              <a href="mailto:hello@careerpak.pk" className="hover:text-primary">
                Contact
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted">
        © 2026 CareerPak · Lahore, Pakistan
      </div>
    </footer>
  );
}
