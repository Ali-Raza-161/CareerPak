import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "./models/User";
import { Company } from "./models/Company";
import { Job } from "./models/Job";
import { Application } from "./models/Application";
import { Alert } from "./models/Alert";
import { Notification } from "./models/Notification";
import {
  companies,
  demoAlerts,
  demoApplications,
  demoSavedJobIds,
  demoUsers,
  jobs,
} from "../lib/mock-data";
import { emptyProfile } from "../lib/mock-data";

export async function seedIfEmpty() {
  const jobCount = await Job.countDocuments();
  if (jobCount > 0) return;

  await Company.insertMany(
    companies.map((c) => ({ ...c, publicId: c.id, ownerId: c.id === "systems" ? "u-employer" : "" })),
  );
  await Job.insertMany(
    jobs.map((j) => ({
      ...j,
      publicId: j.id,
      postedBy: j.companyId === "systems" ? "u-employer" : "u-admin",
      status: "open",
      moderation: "approved",
    })),
  );

  for (const u of demoUsers) {
    await User.create({
      publicId: u.id,
      name: u.name,
      email: u.email,
      password: await bcrypt.hash(u.password, 10),
      role: u.role,
      emailVerified: true,
      status: "active",
      companyId: u.id === "u-employer" ? "systems" : "",
      savedJobIds: u.id === "u-seeker" ? demoSavedJobIds : [],
      profile: u.profile,
    });
  }

  await User.create({
    publicId: "u-admin",
    name: "CareerPak Admin",
    email: "admin@careerpak.pk",
    password: await bcrypt.hash("12345678", 10),
    role: "admin",
    emailVerified: true,
    status: "active",
    savedJobIds: [],
    profile: emptyProfile(),
  });

  await Application.insertMany(demoApplications.map((a) => ({ ...a, publicId: a.id })));
  await Alert.insertMany(demoAlerts.map((a) => ({ ...a, publicId: a.id })));

  console.log("[CareerPak] Seeded MongoDB with jobs, companies, and users.");
}

export async function ensureLiveAccounts() {
  const password = await bcrypt.hash("12345678", 10);
  await User.updateOne(
    { publicId: "u-seeker" },
    {
      $set: {
        name: "Ali Raza",
        email: "mr.aliraza161.9l@gmail.com",
        password,
        emailVerified: true,
        status: "active",
      },
    },
  );
  await User.updateOne(
    { publicId: "u-employer" },
    { $set: { email: "hiring@systemsltd.com", password, emailVerified: true, status: "active" } },
  );
  await User.updateOne(
    { publicId: "u-admin" },
    { $set: { email: "admin@careerpak.pk", password, emailVerified: true, status: "active" } },
  );
}

export async function ensurePhase3() {
  await User.updateOne({ publicId: "u-employer" }, { $set: { companyId: "systems", status: "active" } });
  await Company.updateOne({ publicId: "systems" }, { $set: { ownerId: "u-employer" } });
  await Job.updateMany({ companyId: "systems" }, { $set: { postedBy: "u-employer" } });
  await Job.updateMany({ companyId: { $ne: "systems" }, postedBy: "u-employer" }, { $set: { postedBy: "u-admin" } });
  await Job.updateMany({ moderation: { $exists: false } }, { $set: { moderation: "approved" } });
  await User.updateMany({ status: { $exists: false } }, { $set: { status: "active" } });
}

export async function ensurePhase4() {
  const count = await Notification.countDocuments();
  if (count > 0) return;
  await Notification.create([
    {
      publicId: "n-welcome-seeker",
      userId: "u-seeker",
      type: "system",
      title: "Welcome to CareerPak",
      body: "Application updates and job-alert matches will appear here.",
      link: "/dashboard/alerts",
      read: false,
    },
    {
      publicId: "n-welcome-employer",
      userId: "u-employer",
      type: "system",
      title: "Employer workspace is live",
      body: "You will be notified when candidates apply to your jobs.",
      link: "/employer",
      read: false,
    },
  ]);
}

export async function connectDb() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/careerpak";
  try {
    await mongoose.connect(uri);
    console.log("[CareerPak] Connected to MongoDB");
  } catch {
    console.warn("[CareerPak] Local MongoDB not running. Using in-memory database.");
    try {
      const { MongoMemoryServer } = await import("mongodb-memory-server");
      const mem = await MongoMemoryServer.create();
      await mongoose.connect(mem.getUri());
      console.log("[CareerPak] In-memory MongoDB ready.");
    } catch {
      throw new Error(
        "MongoDB is not available. Start MongoDB locally or set MONGODB_URI (MongoDB Atlas).",
      );
    }
  }
  await seedIfEmpty();
  await ensureLiveAccounts();
  await ensurePhase3();
  await ensurePhase4();
}
