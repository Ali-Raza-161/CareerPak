import type { Request, Response, NextFunction } from "express";
import { User } from "./models/User";
import { verifyToken } from "./utils";

export type AuthedRequest = Request & {
  user?: { id: string; role: "seeker" | "employer" | "admin" };
};

export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Please log in." });
  try {
    const payload = verifyToken(token);
    const user = await User.findOne({ publicId: payload.id });
    if (!user) return res.status(401).json({ error: "Invalid session." });
    if (user.status === "suspended") {
      return res.status(403).json({ error: "This account is suspended." });
    }
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

export function requireRole(...roles: Array<"seeker" | "employer" | "admin">) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: "Please log in." });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "You do not have permission for this action." });
    }
    next();
  };
}

export function toUserDto(user: {
  publicId: string;
  name: string;
  email: string;
  role: string;
  profile: unknown;
  emailVerified?: boolean;
  companyId?: string;
  status?: string;
}) {
  return {
    id: user.publicId,
    name: user.name,
    email: user.email,
    role: user.role,
    profile: user.profile,
    emailVerified: user.emailVerified ?? false,
    companyId: user.companyId || "",
    status: user.status || "active",
  };
}

export function toCompanyDto(company: {
  publicId: string;
  slug: string;
  name: string;
  initials: string;
  industry: string;
  city: string;
  website: string;
  employees: string;
  about: string;
  verified: boolean;
  color: string;
}) {
  return {
    id: company.publicId,
    slug: company.slug,
    name: company.name,
    initials: company.initials,
    industry: company.industry,
    city: company.city,
    website: company.website,
    employees: company.employees,
    about: company.about,
    verified: company.verified,
    color: company.color,
  };
}

export function toJobDto(job: Record<string, unknown>) {
  return {
    id: job.publicId,
    slug: job.slug,
    title: job.title,
    companyId: job.companyId,
    category: job.category,
    city: job.city,
    type: job.type,
    experience: job.experience,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    postedAt: job.postedAt,
    deadline: job.deadline,
    featured: job.featured,
    status: job.status ?? "open",
    moderation: job.moderation ?? "approved",
    postedBy: job.postedBy ?? "",
    description: job.description,
    requirements: job.requirements,
    responsibilities: job.responsibilities,
    tags: job.tags,
  };
}
