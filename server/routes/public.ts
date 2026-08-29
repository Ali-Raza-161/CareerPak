import { Router } from "express";
import { Report } from "../models/Report";
import { Announcement } from "../models/Announcement";
import { newPublicId } from "../utils";
import { requireAuth, type AuthedRequest } from "../middleware";

export const reportsRouter = Router();

reportsRouter.post("/", requireAuth, async (req: AuthedRequest, res) => {
  const reason = String(req.body?.reason || "").trim();
  const targetType = String(req.body?.targetType || "");
  const targetId = String(req.body?.targetId || "");
  if (!reason || !["job", "user", "company"].includes(targetType) || !targetId) {
    return res.status(400).json({ error: "Reason and a valid target are required." });
  }
  const report = await Report.create({
    publicId: newPublicId("r"),
    reporterId: req.user!.id,
    targetType,
    targetId,
    reason: reason.slice(0, 400),
    status: "open",
  });
  return res.status(201).json({
    report: { id: report.publicId, status: report.status },
    message: "Report submitted. The CareerPak team will review it.",
  });
});

export const announcementsPublicRouter = Router();

announcementsPublicRouter.get("/", async (_req, res) => {
  const announcements = await Announcement.find({ active: true }).sort({ createdAt: -1 }).limit(3);
  return res.json({
    announcements: announcements.map((a) => ({
      id: a.publicId,
      title: a.title,
      body: a.body,
    })),
  });
});
