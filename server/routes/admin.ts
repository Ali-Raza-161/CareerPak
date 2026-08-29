import { Router } from "express";
import { User } from "../models/User";
import { Company } from "../models/Company";
import { Job } from "../models/Job";
import { Application } from "../models/Application";
import { Report } from "../models/Report";
import { Announcement } from "../models/Announcement";
import { newPublicId } from "../utils";
import {
  requireAuth,
  requireRole,
  toCompanyDto,
  toJobDto,
  toUserDto,
  type AuthedRequest,
} from "../middleware";

export const adminRouter = Router();
adminRouter.use(requireAuth, requireRole("admin"));

adminRouter.get("/stats", async (_req, res) => {
  const [users, jobs, applications, companies, openReports] = await Promise.all([
    User.countDocuments(),
    Job.countDocuments(),
    Application.countDocuments(),
    Company.countDocuments(),
    Report.countDocuments({ status: "open" }),
  ]);
  const seekers = await User.countDocuments({ role: "seeker" });
  const employers = await User.countDocuments({ role: "employer" });
  const openJobs = await Job.countDocuments({ status: "open" });
  const flagged = await Job.countDocuments({ moderation: "flagged" });
  const [recentApplications, recentJobs] = await Promise.all([
    Application.find().sort({ createdAt: -1 }).limit(8),
    Job.find().sort({ createdAt: -1 }).limit(8),
  ]);
  const seekerIds = [...new Set(recentApplications.map((a) => a.userId))];
  const jobIds = [...new Set(recentApplications.map((a) => a.jobId))];
  const [seekersById, jobsById] = await Promise.all([
    User.find({ publicId: { $in: seekerIds } }),
    Job.find({ publicId: { $in: jobIds } }),
  ]);
  const seekerMap = Object.fromEntries(seekersById.map((u) => [u.publicId, u.name]));
  const jobMap = Object.fromEntries(jobsById.map((j) => [j.publicId, j.title]));
  return res.json({
    stats: {
      users,
      seekers,
      employers,
      jobs,
      openJobs,
      flagged,
      applications,
      companies,
      openReports,
    },
    activity: {
      applications: recentApplications.map((a) => ({
        id: a.publicId,
        seeker: seekerMap[a.userId] || "Candidate",
        job: jobMap[a.jobId] || a.jobId,
        status: a.status,
        at: a.get("createdAt"),
      })),
      jobs: recentJobs.map((j) => ({
        id: j.publicId,
        title: j.title,
        city: j.city,
        status: j.status,
        at: j.get("createdAt") || j.postedAt,
      })),
    },
  });
});

adminRouter.get("/users", async (req, res) => {
  const q = String(req.query.q || "").trim();
  const role = String(req.query.role || "");
  const filter: Record<string, unknown> = {};
  if (role) filter.role = role;
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
    ];
  }
  const users = await User.find(filter).sort({ createdAt: -1 }).limit(100);
  return res.json({
    users: users.map((u) => ({
      ...toUserDto(u),
      createdAt: u.get("createdAt"),
    })),
  });
});

adminRouter.patch("/users/:id", async (req: AuthedRequest, res) => {
  const user = await User.findOne({ publicId: req.params.id });
  if (!user) return res.status(404).json({ error: "User not found." });
  if (user.publicId === req.user!.id) {
    return res.status(400).json({ error: "You cannot change your own admin account here." });
  }
  if (req.body?.status === "active" || req.body?.status === "suspended") {
    user.status = req.body.status;
  }
  if (req.body?.role && ["seeker", "employer", "admin"].includes(req.body.role)) {
    user.role = req.body.role;
  }
  await user.save();
  return res.json({ user: toUserDto(user) });
});

adminRouter.delete("/users/:id", async (req: AuthedRequest, res) => {
  const user = await User.findOne({ publicId: req.params.id });
  if (!user) return res.status(404).json({ error: "User not found." });
  if (user.publicId === req.user!.id) {
    return res.status(400).json({ error: "You cannot delete your own account." });
  }
  await Application.deleteMany({ userId: user.publicId });
  await User.deleteOne({ publicId: user.publicId });
  return res.json({ ok: true });
});

adminRouter.get("/jobs", async (req, res) => {
  const moderation = String(req.query.moderation || "");
  const filter: Record<string, unknown> = {};
  if (moderation) filter.moderation = moderation;
  const jobs = await Job.find(filter).sort({ postedAt: -1 }).limit(200);
  return res.json({ jobs: jobs.map((j) => toJobDto(j.toObject())) });
});

adminRouter.patch("/jobs/:id", async (req, res) => {
  const job = await Job.findOne({ publicId: req.params.id });
  if (!job) return res.status(404).json({ error: "Job not found." });
  if (req.body?.moderation && ["approved", "pending", "flagged", "rejected"].includes(req.body.moderation)) {
    job.moderation = req.body.moderation;
  }
  if (req.body?.status === "open" || req.body?.status === "closed") job.status = req.body.status;
  if (typeof req.body?.featured === "boolean") job.featured = req.body.featured;
  await job.save();
  return res.json({ job: toJobDto(job.toObject()) });
});

adminRouter.get("/companies", async (_req, res) => {
  const companies = await Company.find().sort({ name: 1 });
  return res.json({ companies: companies.map((c) => toCompanyDto(c)) });
});

adminRouter.patch("/companies/:id", async (req, res) => {
  const company = await Company.findOne({ publicId: req.params.id });
  if (!company) return res.status(404).json({ error: "Company not found." });
  if (typeof req.body?.verified === "boolean") company.verified = req.body.verified;
  await company.save();
  return res.json({ company: toCompanyDto(company) });
});

adminRouter.get("/reports", async (_req, res) => {
  const reports = await Report.find().sort({ createdAt: -1 }).limit(100);
  return res.json({
    reports: reports.map((r) => ({
      id: r.publicId,
      reporterId: r.reporterId,
      targetType: r.targetType,
      targetId: r.targetId,
      reason: r.reason,
      status: r.status,
      createdAt: r.get("createdAt"),
    })),
  });
});

adminRouter.patch("/reports/:id", async (req, res) => {
  const report = await Report.findOne({ publicId: req.params.id });
  if (!report) return res.status(404).json({ error: "Report not found." });
  if (req.body?.status === "open" || req.body?.status === "resolved") report.status = req.body.status;
  await report.save();
  return res.json({
    report: {
      id: report.publicId,
      reporterId: report.reporterId,
      targetType: report.targetType,
      targetId: report.targetId,
      reason: report.reason,
      status: report.status,
    },
  });
});

adminRouter.get("/announcements", async (_req, res) => {
  const announcements = await Announcement.find().sort({ createdAt: -1 });
  return res.json({
    announcements: announcements.map((a) => ({
      id: a.publicId,
      title: a.title,
      body: a.body,
      active: a.active,
    })),
  });
});

adminRouter.post("/announcements", async (req, res) => {
  const title = String(req.body?.title || "").trim();
  const body = String(req.body?.body || "").trim();
  if (title.length < 3 || body.length < 8) {
    return res.status(400).json({ error: "Title and message are required." });
  }
  const announcement = await Announcement.create({
    publicId: newPublicId("an"),
    title: title.slice(0, 120),
    body: body.slice(0, 400),
    active: true,
  });
  return res.status(201).json({
    announcement: {
      id: announcement.publicId,
      title: announcement.title,
      body: announcement.body,
      active: announcement.active,
    },
  });
});

adminRouter.patch("/announcements/:id", async (req, res) => {
  const announcement = await Announcement.findOne({ publicId: req.params.id });
  if (!announcement) return res.status(404).json({ error: "Announcement not found." });
  if (typeof req.body?.active === "boolean") announcement.active = req.body.active;
  if (typeof req.body?.title === "string") announcement.title = req.body.title.slice(0, 120);
  if (typeof req.body?.body === "string") announcement.body = req.body.body.slice(0, 400);
  await announcement.save();
  return res.json({
    announcement: {
      id: announcement.publicId,
      title: announcement.title,
      body: announcement.body,
      active: announcement.active,
    },
  });
});
