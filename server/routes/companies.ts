import { Router } from "express";
import { Company } from "../models/Company";
import { Job } from "../models/Job";
import { toCompanyDto, toJobDto } from "../middleware";

export const companiesRouter = Router();

companiesRouter.get("/", async (_req, res) => {
  const companies = await Company.find().sort({ name: 1 });
  return res.json({
    companies: companies.map((c) => toCompanyDto(c)),
  });
});

companiesRouter.get("/:slug", async (req, res) => {
  const company = await Company.findOne({ slug: req.params.slug });
  if (!company) return res.status(404).json({ error: "Company not found." });
  const listings = await Job.find({ companyId: company.publicId, status: "open" });
  return res.json({
    company: toCompanyDto(company),
    jobs: listings.map((j) => toJobDto(j.toObject())),
  });
});
