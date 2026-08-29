import { Router } from "express";
import { User } from "../models/User";
import { Job } from "../models/Job";
import { Application } from "../models/Application";
import { Alert } from "../models/Alert";
import { newPublicId } from "../utils";
import { requireAuth, requireRole, type AuthedRequest } from "../middleware";
import { notify } from "../notify";

export const meRouter = Router();

meRouter.post("/apply/:jobId", requireAuth, requireRole("seeker"), async (req: AuthedRequest, res) => {
  const job = await Job.findOne({ publicId: req.params.jobId, status: "open" });
  if (!job) return res.status(404).json({ error: "Job not found or closed." });
  const exists = await Application.findOne({ jobId: job.publicId, userId: req.user!.id });
  if (exists) return res.status(409).json({ error: "You already applied to this job." });
  const application = await Application.create({
    publicId: newPublicId("a"),
    jobId: job.publicId,
    userId: req.user!.id,
    status: "applied",
    appliedAt: new Date().toISOString().slice(0, 10),
  });
  const seeker = await User.findOne({ publicId: req.user!.id });
  if (job.postedBy) {
    await notify({
      userId: job.postedBy,
      type: "application",
      title: "New applicant",
      body: `${seeker?.name || "A candidate"} applied for ${job.title}.`,
      link: `/employer/jobs/${job.publicId}`,
    });
  }
  return res.status(201).json({
    application: {
      id: application.publicId,
      jobId: application.jobId,
      userId: application.userId,
      status: application.status,
      appliedAt: application.appliedAt,
    },
  });
});

meRouter.post("/saved/:jobId", requireAuth, async (req: AuthedRequest, res) => {
  const user = await User.findOne({ publicId: req.user!.id });
  if (!user) return res.status(404).json({ error: "User not found." });
  const jobId = req.params.jobId;
  const saved = new Set(user.savedJobIds);
  if (saved.has(jobId)) saved.delete(jobId);
  else saved.add(jobId);
  user.savedJobIds = [...saved];
  await user.save();
  return res.json({ savedJobIds: user.savedJobIds });
});

meRouter.post("/alerts", requireAuth, async (req: AuthedRequest, res) => {
  const keyword = String(req.body?.keyword || "").trim();
  if (!keyword) return res.status(400).json({ error: "Keyword is required." });
  const alert = await Alert.create({
    publicId: newPublicId("al"),
    userId: req.user!.id,
    keyword,
    category: req.body?.category || "all",
    city: req.body?.city || "all",
    enabled: true,
  });
  return res.status(201).json({
    alert: {
      id: alert.publicId,
      userId: alert.userId,
      keyword: alert.keyword,
      category: alert.category,
      city: alert.city,
      enabled: alert.enabled,
    },
  });
});

meRouter.patch("/alerts/:id", requireAuth, async (req: AuthedRequest, res) => {
  const alert = await Alert.findOne({ publicId: req.params.id, userId: req.user!.id });
  if (!alert) return res.status(404).json({ error: "Alert not found." });
  if (typeof req.body?.enabled === "boolean") alert.enabled = req.body.enabled;
  await alert.save();
  return res.json({
    alert: {
      id: alert.publicId,
      userId: alert.userId,
      keyword: alert.keyword,
      category: alert.category,
      city: alert.city,
      enabled: alert.enabled,
    },
  });
});

meRouter.delete("/alerts/:id", requireAuth, async (req: AuthedRequest, res) => {
  await Alert.deleteOne({ publicId: req.params.id, userId: req.user!.id });
  return res.json({ ok: true });
});

meRouter.get("/notifications", requireAuth, async (req: AuthedRequest, res) => {
  const { Notification } = await import("../models/Notification");
  const items = await Notification.find({ userId: req.user!.id }).sort({ createdAt: -1 }).limit(40);
  return res.json({
    unread: items.filter((n) => !n.read).length,
    notifications: items.map((n) => ({
      id: n.publicId,
      type: n.type,
      title: n.title,
      body: n.body,
      link: n.link,
      read: n.read,
      createdAt: n.get("createdAt"),
    })),
  });
});

meRouter.patch("/notifications/read", requireAuth, async (req: AuthedRequest, res) => {
  const { Notification } = await import("../models/Notification");
  const id = String(req.body?.id || "");
  if (id) {
    await Notification.updateOne({ publicId: id, userId: req.user!.id }, { $set: { read: true } });
  } else {
    await Notification.updateMany({ userId: req.user!.id }, { $set: { read: true } });
  }
  return res.json({ ok: true });
});
