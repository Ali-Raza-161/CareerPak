"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import type { UserRole } from "@/lib/types";
import { homeForRole } from "@/lib/utils";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signup } = useAuth();
  const initialRole = searchParams.get("role") === "employer" ? "employer" : "seeker";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>(initialRole);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    const result = await signup({ name, email, password, role });
    setLoading(false);
    if (!result.ok) {
      setError(result.error ?? "Could not create account");
      return;
    }
    router.push(homeForRole(role));
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <h1 className="text-2xl font-bold">Create your CareerPak account</h1>
      <p className="mt-1 text-sm text-muted">Job seekers apply in one click. Employers can post jobs and track applicants.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-[16px] border border-border bg-card p-6 shadow-card">
        {error && <p className="rounded-[12px] bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
        <div className="grid grid-cols-2 gap-2 rounded-[12px] bg-muted-bg p-1">
          {(["seeker", "employer"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`rounded-[10px] py-2 text-sm font-medium ${
                role === r ? "bg-card text-foreground shadow-sm" : "text-muted"
              }`}
            >
              {r === "seeker" ? "Job seeker" : "Employer"}
            </button>
          ))}
        </div>
        <label className="block text-sm font-medium">
          Full name
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
          />
        </label>
        <label className="block text-sm font-medium">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
          />
        </label>
        <button type="submit" disabled={loading} className="w-full rounded-[12px] bg-primary py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60">
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary">
          Log in
        </Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}
