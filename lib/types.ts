export type UserRole = "seeker" | "employer" | "admin";

export type JobType = "full-time" | "part-time" | "remote" | "internship";

export type ExperienceLevel =
  | "internship"
  | "entry"
  | "mid"
  | "senior"
  | "executive";

export type ApplicationStatus =
  | "applied"
  | "shortlisted"
  | "interview"
  | "rejected"
  | "hired";

export type JobCategory =
  | "government"
  | "banking"
  | "it"
  | "internship"
  | "healthcare"
  | "education";

export type Company = {
  id: string;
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
};

export type Job = {
  id: string;
  slug: string;
  title: string;
  companyId: string;
  category: JobCategory;
  city: string;
  type: JobType;
  experience: ExperienceLevel;
  salaryMin?: number;
  salaryMax?: number;
  postedAt: string;
  deadline: string;
  featured: boolean;
  status?: "open" | "closed";
  moderation?: "approved" | "pending" | "flagged" | "rejected";
  postedBy?: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  tags: string[];
  applicants?: number;
};

export type Education = {
  id: string;
  school: string;
  degree: string;
  field: string;
  year: string;
};

export type Experience = {
  id: string;
  company: string;
  title: string;
  start: string;
  end: string;
  current: boolean;
  summary: string;
};

export type SeekerProfile = {
  headline: string;
  city: string;
  phone: string;
  about: string;
  skills: string[];
  experience: Experience[];
  education: Education[];
  cvFileName?: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  profile: SeekerProfile;
};

export type SessionUser = Omit<User, "password"> & {
  emailVerified?: boolean;
  companyId?: string;
  status?: "active" | "suspended";
};

export type Application = {
  id: string;
  jobId: string;
  userId: string;
  status: ApplicationStatus;
  appliedAt: string;
  note?: string;
  interviewAt?: string;
};

export type Applicant = Application & {
  seeker: {
    id: string;
    name: string;
    email: string;
    profile: SeekerProfile;
  } | null;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  active?: boolean;
};

export type SiteReport = {
  id: string;
  reporterId: string;
  targetType: "job" | "user" | "company";
  targetId: string;
  reason: string;
  status: "open" | "resolved";
  createdAt?: string;
};

export type JobAlert = {
  id: string;
  userId: string;
  keyword: string;
  category: JobCategory | "all";
  city: string | "all";
  enabled: boolean;
};

export type SiteNotification = {
  id: string;
  type: "application" | "status" | "alert" | "system";
  title: string;
  body: string;
  link?: string;
  read: boolean;
  createdAt?: string;
};
