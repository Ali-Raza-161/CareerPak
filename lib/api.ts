import type {
  Announcement,
  Applicant,
  Application,
  Company,
  Job,
  JobAlert,
  SeekerProfile,
  SessionUser,
  SiteNotification,
  SiteReport,
  UserRole,
} from "./types";

function baseUrl() {
  if (typeof window === "undefined") {
    return process.env.API_URL || "http://localhost:4000";
  }
  return "";
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("careerpak_token") : null;
  const res = await fetch(`${baseUrl()}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function loginRequest(email: string, password: string) {
  return api<{ token: string; user: SessionUser }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function signupRequest(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}) {
  return api<{ token: string; user: SessionUser }>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function bootstrapRequest() {
  return api<{
    user: SessionUser;
    savedJobIds: string[];
    applications: Application[];
    alerts: JobAlert[];
  }>("/api/auth/bootstrap");
}

export function updateProfileRequest(profile: SeekerProfile) {
  return api<{ user: SessionUser }>("/api/auth/profile", {
    method: "PATCH",
    body: JSON.stringify(profile),
  });
}

export function applyRequest(jobId: string) {
  return api<{ application: Application }>(`/api/me/apply/${jobId}`, { method: "POST" });
}

export function toggleSaveRequest(jobId: string) {
  return api<{ savedJobIds: string[] }>(`/api/me/saved/${jobId}`, { method: "POST" });
}

export function addAlertRequest(alert: Omit<JobAlert, "id" | "userId">) {
  return api<{ alert: JobAlert }>("/api/me/alerts", {
    method: "POST",
    body: JSON.stringify(alert),
  });
}

export function toggleAlertRequest(id: string, enabled: boolean) {
  return api<{ alert: JobAlert }>(`/api/me/alerts/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ enabled }),
  });
}

export function removeAlertRequest(id: string) {
  return api<{ ok: boolean }>(`/api/me/alerts/${id}`, { method: "DELETE" });
}

export function forgotPasswordRequest(email: string) {
  return api<{ message: string }>("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function resetPasswordRequest(token: string, password: string) {
  return api<{ message: string }>("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
}

export function fetchJobs(params?: Record<string, string>) {
  const query = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v) query.set(k, v);
    });
  }
  const qs = query.toString();
  return api<{ jobs: Job[] }>(`/api/jobs${qs ? `?${qs}` : ""}`);
}

export function fetchJob(slug: string) {
  return api<{ job: Job; company: Company | null; related?: Job[] }>(`/api/jobs/${slug}`);
}

export function fetchCompanies() {
  return api<{ companies: Company[] }>("/api/companies");
}

export function fetchCompany(slug: string) {
  return api<{ company: Company; jobs: Job[] }>(`/api/companies/${slug}`);
}

export function createJobRequest(body: Record<string, unknown>) {
  return api<{ job: Job }>("/api/jobs", { method: "POST", body: JSON.stringify(body) });
}

export function updateJobRequest(id: string, body: Record<string, unknown>) {
  return api<{ job: Job }>(`/api/jobs/${id}`, { method: "PUT", body: JSON.stringify(body) });
}

export function closeJobRequest(id: string) {
  return api<{ job: Job }>(`/api/jobs/${id}`, { method: "DELETE" });
}

export function employerOverview() {
  return api<{
    company: Company | null;
    stats: {
      jobs: number;
      open: number;
      closed: number;
      applicants: number;
      newApplicants: number;
      interviews: number;
    };
    recentJobs: Job[];
  }>("/api/employer/overview");
}

export function employerJobs() {
  return api<{ jobs: Job[] }>("/api/employer/jobs");
}

export function employerApplicants(jobId: string) {
  return api<{ job: Job; applicants: Applicant[] }>(`/api/employer/jobs/${jobId}/applicants`);
}

export function updateApplicantRequest(
  id: string,
  body: { status?: string; note?: string; interviewAt?: string },
) {
  return api<{ application: Application }>(`/api/employer/applications/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function renewJobRequest(id: string) {
  return api<{ job: Job }>(`/api/employer/jobs/${id}/renew`, { method: "POST" });
}

export function employerCompany() {
  return api<{ company: Company | null }>("/api/employer/company");
}

export function saveEmployerCompany(body: Record<string, unknown>) {
  return api<{ company: Company }>("/api/employer/company", {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function fetchNotifications() {
  return api<{ unread: number; notifications: SiteNotification[] }>("/api/me/notifications");
}

export function markNotificationsRead(id?: string) {
  return api<{ ok: boolean }>("/api/me/notifications/read", {
    method: "PATCH",
    body: JSON.stringify(id ? { id } : {}),
  });
}

export function adminStats() {
  return api<{
    stats: {
      users: number;
      seekers: number;
      employers: number;
      jobs: number;
      openJobs: number;
      flagged: number;
      applications: number;
      companies: number;
      openReports: number;
    };
    activity?: {
      applications: { id: string; seeker: string; job: string; status: string; at?: string }[];
      jobs: { id: string; title: string; city: string; status: string; at?: string }[];
    };
  }>("/api/admin/stats");
}

export function adminUsers(params?: Record<string, string>) {
  const qs = new URLSearchParams();
  if (params) Object.entries(params).forEach(([k, v]) => v && qs.set(k, v));
  const q = qs.toString();
  return api<{ users: SessionUser[] }>(`/api/admin/users${q ? `?${q}` : ""}`);
}

export function patchAdminUser(id: string, body: Record<string, unknown>) {
  return api<{ user: SessionUser }>(`/api/admin/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function deleteAdminUser(id: string) {
  return api<{ ok: boolean }>(`/api/admin/users/${id}`, { method: "DELETE" });
}

export function adminJobs(moderation?: string) {
  const qs = moderation ? `?moderation=${moderation}` : "";
  return api<{ jobs: Job[] }>(`/api/admin/jobs${qs}`);
}

export function patchAdminJob(id: string, body: Record<string, unknown>) {
  return api<{ job: Job }>(`/api/admin/jobs/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function adminCompanies() {
  return api<{ companies: Company[] }>("/api/admin/companies");
}

export function patchAdminCompany(id: string, body: { verified: boolean }) {
  return api<{ company: Company }>(`/api/admin/companies/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function adminReports() {
  return api<{ reports: SiteReport[] }>("/api/admin/reports");
}

export function patchAdminReport(id: string, body: { status: "open" | "resolved" }) {
  return api<{ report: SiteReport }>(`/api/admin/reports/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function adminAnnouncements() {
  return api<{ announcements: Announcement[] }>("/api/admin/announcements");
}

export function createAnnouncement(body: { title: string; body: string }) {
  return api<{ announcement: Announcement }>("/api/admin/announcements", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function patchAnnouncement(id: string, body: Record<string, unknown>) {
  return api<{ announcement: Announcement }>(`/api/admin/announcements/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function fetchAnnouncements() {
  return api<{ announcements: Announcement[] }>("/api/announcements");
}

export function reportJobRequest(jobId: string, reason: string) {
  return api<{ message: string }>("/api/reports", {
    method: "POST",
    body: JSON.stringify({ targetType: "job", targetId: jobId, reason }),
  });
}
