"use client";

import Link from "next/link";
import { useState } from "react";
import { forgotPasswordRequest } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-bold">Reset your password</h1>
      <p className="mt-1 text-sm text-muted">
        Enter your email. In development, the reset link is printed in the API terminal.
      </p>
      {sent ? (
        <div className="mt-6 rounded-[16px] border border-success/30 bg-success/10 p-6 text-sm">
          If that account exists, a reset link was generated. Check the API console, then open the link.
          <Link href="/login" className="mt-3 block font-semibold text-primary">
            Back to login
          </Link>
        </div>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            try {
              await forgotPasswordRequest(email);
              setSent(true);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Could not send reset link.");
            }
          }}
          className="mt-6 space-y-4 rounded-[16px] border border-border bg-card p-6 shadow-card"
        >
          {error && <p className="text-sm text-danger">{error}</p>}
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
          <button type="submit" className="w-full rounded-[12px] bg-primary py-2.5 text-sm font-semibold text-white">
            Send reset link
          </button>
        </form>
      )}
    </div>
  );
}
