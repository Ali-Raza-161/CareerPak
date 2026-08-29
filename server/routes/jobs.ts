import { Router } from "express";
import { z } from "zod";
import { Job } from "../models/Job";
import { Company } from "../models/Company";
import { User } from "../models/User";
import { newPublicId, slugify } from "../utils";
import { requireAuth, requireRole, toCompanyDto, toJobDto, type AuthedRequest } from "../middleware";
import { notifyJobAlerts } from "../notify";

export const jobsRouter = Router();

jobsRouter.get("/", async (req, res) => {
  const q = String(req.query.q || "").trim();
  const city = String(req.query.city || "");
  const category = String(req.query.category || "");
  const type = String(req.query.type || "");
  const experience = String(req.query.experience || "");
  const salary = String(req.query.salary || "");
  const featured = req.query.featured === "true";
  const status = String(req.query.status || "open");

  const filter: Record<string, unknown> = {};
  if (status !== "all") filter.status = status;
  if (req.query.moderation) {
    filter.moderation = String(req.query.moderation);
  } else if (status !== "all") {
    filter.moderation = { $in: ["approved", "flagged"] };
  }
  if (city) filter.city = city;
  if (category) filter.category = category;
  if (type) filter.type = type;
  if (experience) filter.experience = experience;
  if (featured) filter.featured = true;
  if (salary === "50") filter.salaryMin = { $gte: 50000 };
  if (salary === "100") filter.salaryMin = { $gte: 100000 };
  if (salary === "200") filter.salaryMin = { $gte: 200000 };
  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { tags: { $regex: q, $options: "i" } },
      { city: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
    ];
  }

  const jobs = await Job.find(filter).sort({ postedAt: -1, createdAt: -1 });
  return res.json({ jobs: jobs.map((j) => toJobDto(j.toObject())) });
});

jobsRouter.get("/:slug", async (req, res) => {
  const job = await Job.findOne({ slug: req.params.slug });
  if (!job) return res.status(404).json({ error: "Job not found." });
  const company = await Company.findOne({ publicId: job.companyId });
  const related = await Job.find({
    category: job.category,
    status: "open",
    publicId: { $ne: job.publicId },
  })
    .sort({ postedAt: -1 })
    .limit(3);
  return res.json({
    job: toJobDto(job.toObject()),
    company: company ? toCompanyDto(company) : null,
    related: related.map((j) => toJobDto(j.toObject())),
  });
});

const jobBody = z.object({
  title: z.string().trim().min(3).max(140),
  companyId: z.string().min(1),
  category: z.enum(["government", "banking", "it", "internship", "healthcare", "education"]),
  city: z.string().min(2),
  type: z.enum(["full-time", "part-time", "remote", "internship"]),
  experience: z.enum(["internship", "entry", "mid", "senior", "executive"]),
  salaryMin: z.number().optional(),
  salaryMax: z.number().optional(),
  deadline: z.string().min(8),
  description: z.string().min(20),
  requirements: z.array(z.string()).default([]),
  responsibilities: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().optional(),
});

jobsRouter.post("/", requireAuth, requireRole("employer", "admin"), async (req: AuthedRequest, res) => {
  const parsed = jobBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid job data." });
  }
  const data = { ...parsed.data };
  if (req.user!.role === "employer") {
    const employer = await User.findOne({ publicId: req.user!.id });
    if (!employer?.companyId) {
      return res.status(400).json({ error: "Set up your company profile before posting a job." });
    }
    data.companyId = employer.companyId;
  }
  const company = await Company.findOne({ publicId: data.companyId });
  if (!company) return res.status(400).json({ error: "Unknown company." });

  let slug = slugify(`${data.title}-${data.city}`);
  const clash = await Job.findOne({ slug });
  if (clash) slug = `${slug}-${Date.now().toString().slice(-4)}`;

  const job = await Job.create({
    ...data,
    publicId: newPublicId("j"),
    slug,
    postedBy: req.user!.id,
    postedAt: new Date().toISOString().slice(0, 10),
    featured: req.user!.role === "admin" ? Boolean(data.featured) : false,
    status: "open",
    moderation: "approved",
  });
  void notifyJobAlerts({
    publicId: job.publicId,
    title: job.title,
    slug: job.slug,
    city: job.city,
    category: String(job.category),
    tags: job.tags,
  });
  return res.status(201).json({ job: toJobDto(job.toObject()) });
});

jobsRouter.put("/:id", requireAuth, requireRole("employer", "admin"), async (req: AuthedRequest, res) => {
  const job = await Job.findOne({ publicId: req.params.id });
  if (!job) return res.status(404).json({ error: "Job not found." });
  if (req.user!.role !== "admin") {
    const employer = await User.findOne({ publicId: req.user!.id });
    if (job.postedBy !== req.user!.id && job.companyId !== employer?.companyId) {
      return res.status(403).json({ error: "You can only edit your own jobs." });
    }
  }
  const allowed = [
    "title",
    "description",
    "requirements",
    "responsibilities",
    "salaryMin",
    "salaryMax",
    "deadline",
    "status",
    "city",
    "type",
    "experience",
    "category",
    "tags",
  ];
  for (const key of allowed) {
    if (req.body[key] !== undefined) (job as unknown as Record<string, unknown>)[key] = req.body[key];
  }
  await job.save();
  return res.json({ job: toJobDto(job.toObject()) });
});

jobsRouter.delete("/:id", requireAuth, requireRole("employer", "admin"), async (req: AuthedRequest, res) => {
  const job = await Job.findOne({ publicId: req.params.id });
  if (!job) return res.status(404).json({ error: "Job not found." });
  if (req.user!.role !== "admin") {
    const employer = await User.findOne({ publicId: req.user!.id });
    if (job.postedBy !== req.user!.id && job.companyId !== employer?.companyId) {
      return res.status(403).json({ error: "You can only close your own jobs." });
    }
  }
  job.status = "closed";
  await job.save();
  return res.json({ job: toJobDto(job.toObject()) });
});
