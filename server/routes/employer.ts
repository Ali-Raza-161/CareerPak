import { Router } from "express";
import { z } from "zod";
import { User } from "../models/User";
import { Company } from "../models/Company";
import { Job } from "../models/Job";
import { Application } from "../models/Application";
import { newPublicId, slugify } from "../utils";
import { requireAuth, requireRole, toCompanyDto, toJobDto, type AuthedRequest } from "../middleware";
import { notify } from "../notify";

export const employerRouter = Router();
employerRouter.use(requireAuth, requireRole("employer", "admin"));

async function employerCompanyId(req: AuthedRequest) {
  const user = await User.findOne({ publicId: req.user!.id });
  return user?.companyId || "";
}

function canManageJob(job: { postedBy?: string; companyId?: string }, userId: string, companyId: string) {
  return job.postedBy === userId || (companyId && job.companyId === companyId) || false;
}

employerRouter.get("/overview", async (req: AuthedRequest, res) => {
  const companyId = await employerCompanyId(req);
  const filter =
    req.user!.role === "admin"
      ? {}
      : { $or: [{ postedBy: req.user!.id }, ...(companyId ? [{ companyId }] : [])] };
  const jobs = await Job.find(filter);
  const jobIds = jobs.map((j) => j.publicId);
  const applications = await Application.find({ jobId: { $in: jobIds } });
  const company = companyId ? await Company.findOne({ publicId: companyId }) : null;
  return res.json({
    company: company ? toCompanyDto(company) : null,
    stats: {
      jobs: jobs.length,
      open: jobs.filter((j) => j.status === "open").length,
      closed: jobs.filter((j) => j.status === "closed").length,
      applicants: applications.length,
      newApplicants: applications.filter((a) => a.status === "applied").length,
      interviews: applications.filter((a) => a.status === "interview").length,
    },
    recentJobs: jobs
      .sort((a, b) => String(b.postedAt).localeCompare(String(a.postedAt)))
      .slice(0, 5)
      .map((j) => toJobDto(j.toObject())),
  });
});

employerRouter.get("/jobs", async (req: AuthedRequest, res) => {
  const companyId = await employerCompanyId(req);
  const filter =
    req.user!.role === "admin"
      ? {}
      : { $or: [{ postedBy: req.user!.id }, ...(companyId ? [{ companyId }] : [])] };
  const jobs = await Job.find(filter).sort({ postedAt: -1 });
  const counts = await Application.aggregate([{ $group: { _id: "$jobId", count: { $sum: 1 } } }]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));
  return res.json({
    jobs: jobs.map((j) => ({ ...toJobDto(j.toObject()), applicants: countMap[j.publicId] || 0 })),
  });
});

employerRouter.get("/jobs/:id/applicants", async (req: AuthedRequest, res) => {
  const job = await Job.findOne({ publicId: req.params.id });
  if (!job) return res.status(404).json({ error: "Job not found." });
  const companyId = await employerCompanyId(req);
  if (req.user!.role !== "admin" && !canManageJob(job, req.user!.id, companyId)) {
    return res.status(403).json({ error: "You can only view applicants for your jobs." });
  }
  const applications = await Application.find({ jobId: job.publicId }).sort({ createdAt: -1 });
  const users = await User.find({ publicId: { $in: applications.map((a) => a.userId) } });
  const userMap = Object.fromEntries(users.map((u) => [u.publicId, u]));
  return res.json({
    job: toJobDto(job.toObject()),
    applicants: applications.map((a) => {
      const seeker = userMap[a.userId];
      return {
        id: a.publicId,
        jobId: a.jobId,
        userId: a.userId,
        status: a.status,
        appliedAt: a.appliedAt,
        note: a.note || "",
        interviewAt: a.interviewAt || "",
        seeker: seeker
          ? {
              id: seeker.publicId,
              name: seeker.name,
              email: seeker.email,
              profile: seeker.profile,
            }
          : null,
      };
    }),
  });
});

employerRouter.patch("/applications/:id", async (req: AuthedRequest, res) => {
  const application = await Application.findOne({ publicId: req.params.id });
  if (!application) return res.status(404).json({ error: "Application not found." });
  const job = await Job.findOne({ publicId: application.jobId });
  if (!job) return res.status(404).json({ error: "Job not found." });
  const companyId = await employerCompanyId(req);
  if (req.user!.role !== "admin" && !canManageJob(job, req.user!.id, companyId)) {
    return res.status(403).json({ error: "You can only update applicants for your jobs." });
  }
  const allowed = ["applied", "shortlisted", "interview", "rejected", "hired"];
  const prevStatus = application.status;
  if (req.body?.status && allowed.includes(req.body.status)) application.status = req.body.status;
  if (typeof req.body?.note === "string") application.note = req.body.note.slice(0, 500);
  if (typeof req.body?.interviewAt === "string") application.interviewAt = req.body.interviewAt;
  await application.save();
  if (application.status !== prevStatus) {
    const labels: Record<string, string> = {
      applied: "received",
      shortlisted: "shortlisted",
      interview: "invited to interview",
      rejected: "not selected this time",
      hired: "hired",
    };
    await notify({
      userId: application.userId,
      type: "status",
      title: `Application ${labels[application.status] || "updated"}`,
      body: `Your application for ${job.title} is now ${labels[application.status] || application.status}.`,
      link: "/dashboard/applications",
    });
  }
  return res.json({
    application: {
      id: application.publicId,
      jobId: application.jobId,
      userId: application.userId,
      status: application.status,
      appliedAt: application.appliedAt,
      note: application.note,
      interviewAt: application.interviewAt,
    },
  });
});

employerRouter.post("/jobs/:id/renew", async (req: AuthedRequest, res) => {
  const job = await Job.findOne({ publicId: req.params.id });
  if (!job) return res.status(404).json({ error: "Job not found." });
  const companyId = await employerCompanyId(req);
  if (req.user!.role !== "admin" && !canManageJob(job, req.user!.id, companyId)) {
    return res.status(403).json({ error: "You can only renew your own jobs." });
  }
  const today = new Date();
  const deadline = new Date(today);
  deadline.setDate(deadline.getDate() + 30);
  job.postedAt = today.toISOString().slice(0, 10);
  job.deadline = deadline.toISOString().slice(0, 10);
  job.status = "open";
  if (job.moderation === "rejected") job.moderation = "approved";
  await job.save();
  return res.json({ job: toJobDto(job.toObject()) });
});

const companyBody = z.object({
  name: z.string().trim().min(2).max(80),
  industry: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(40),
  website: z.string().trim().max(160).optional().default(""),
  employees: z.string().trim().max(40).optional().default(""),
  about: z.string().trim().min(20).max(800),
  color: z.string().trim().max(20).optional(),
});

employerRouter.get("/company", async (req: AuthedRequest, res) => {
  const companyId = await employerCompanyId(req);
  if (!companyId) return res.json({ company: null });
  const company = await Company.findOne({ publicId: companyId });
  return res.json({ company: company ? toCompanyDto(company) : null });
});

employerRouter.put("/company", async (req: AuthedRequest, res) => {
  const parsed = companyBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid company data." });
  }
  const user = await User.findOne({ publicId: req.user!.id });
  if (!user) return res.status(404).json({ error: "User not found." });
  const data = parsed.data;
  const initials = data.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();

  if (user.companyId) {
    const company = await Company.findOne({ publicId: user.companyId });
    if (!company) return res.status(404).json({ error: "Company not found." });
    company.name = data.name;
    company.industry = data.industry;
    company.city = data.city;
    company.website = data.website || company.website;
    company.employees = data.employees || company.employees;
    company.about = data.about;
    company.initials = initials;
    if (data.color) company.color = data.color;
    await company.save();
    return res.json({ company: toCompanyDto(company) });
  }

  let slug = slugify(data.name);
  if (await Company.findOne({ slug })) slug = `${slug}-${Date.now().toString().slice(-4)}`;
  const company = await Company.create({
    publicId: newPublicId("c"),
    slug,
    name: data.name,
    initials,
    industry: data.industry,
    city: data.city,
    website: data.website || "https://",
    employees: data.employees || "1–50",
    about: data.about,
    verified: false,
    color: data.color || "#2563EB",
    ownerId: user.publicId,
  });
  user.companyId = company.publicId;
  await user.save();
  return res.status(201).json({ company: toCompanyDto(company) });
});
