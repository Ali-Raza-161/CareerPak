"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, Flag, Share2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { reportJobRequest } from "@/lib/api";
import { cn } from "@/lib/utils";

export function JobActions({ jobId }: { jobId: string }) {
  const router = useRouter();
  const { user, savedJobIds, toggleSave, applyToJob, applications } = useAuth();
  const [message, setMessage] = useState("");
  const [applying, setApplying] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState("");
  const applied = applications.some((a) => a.jobId === jobId);
  const saved = savedJobIds.includes(jobId);
  const canApply = !user || user.role === "seeker";

  function apply() {
    if (!user) {
      router.push("/login");
      return;
    }
    setApplying(true);
    void applyToJob(jobId).then((result) => {
      setApplying(false);
      setMessage(result.ok ? "Application submitted. Track it in your dashboard." : result.error ?? "");
    });
  }

  async function share() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Link copied to clipboard.");
    } catch {
      setMessage(url);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={apply}
        disabled={applied || applying || !canApply}
        className="w-full rounded-[12px] bg-primary py-3 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
      >
        {!canApply ? "Hiring accounts cannot apply" : applied ? "Already applied" : applying ? "Submitting…" : "Apply with profile"}
      </button>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            if (!user) {
              router.push("/login");
              return;
            }
            toggleSave(jobId);
          }}
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-[12px] border border-border py-2.5 text-sm font-medium hover:bg-muted-bg",
            saved && "border-primary/40 text-primary",
          )}
        >
          <Bookmark className={cn("h-4 w-4", saved && "fill-current")} />
          {saved ? "Saved" : "Save"}
        </button>
        <button
          type="button"
          onClick={share}
          className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-border py-2.5 text-sm font-medium hover:bg-muted-bg"
        >
          <Share2 className="h-4 w-4" />
          Share
        </button>
      </div>
      {user && (
        <div>
          <button
            type="button"
            onClick={() => setReportOpen((v) => !v)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[12px] border border-border py-2 text-xs font-medium text-muted hover:bg-muted-bg"
          >
            <Flag className="h-3.5 w-3.5" />
            Report listing
          </button>
          {reportOpen && (
            <form
              className="mt-2 space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!reason.trim()) return;
                setReporting(true);
                try {
                  const data = await reportJobRequest(jobId, reason.trim());
                  setMessage(data.message);
                  setReportOpen(false);
                  setReason("");
                } catch (err) {
                  setMessage(err instanceof Error ? err.message : "Could not submit report.");
                } finally {
                  setReporting(false);
                }
              }}
            >
              <textarea
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Describe the issue"
                rows={3}
                className="w-full rounded-[12px] border border-border bg-background px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={reporting}
                className="w-full rounded-[12px] bg-muted-bg py-2 text-xs font-semibold"
              >
                {reporting ? "Sending…" : "Submit report"}
              </button>
            </form>
          )}
        </div>
      )}
      {message && <p className="text-xs text-accent">{message}</p>}
    </div>
  );
}
