"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { resetPasswordRequest } from "@/lib/api";

function ResetForm() {
  const token = useSearchParams().get("token") || "";
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-bold">Set a new password</h1>
      {done ? (
        <p className="mt-4 text-sm">
          Password updated.{" "}
          <Link href="/login" className="font-semibold text-primary">
            Log in
          </Link>
        </p>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await resetPasswordRequest(token, password);
              setDone(true);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Could not reset password.");
            }
          }}
          className="mt-6 space-y-4 rounded-[16px] border border-border bg-card p-6 shadow-card"
        >
          {error && <p className="text-sm text-danger">{error}</p>}
          <label className="block text-sm font-medium">
            New password
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2.5 text-sm"
            />
          </label>
          <button type="submit" className="w-full rounded-[12px] bg-primary py-2.5 text-sm font-semibold text-white">
            Update password
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
