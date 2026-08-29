import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { User } from "../models/User";
import { Application } from "../models/Application";
import { Alert } from "../models/Alert";
import { demoAlerts, demoApplications, demoSavedJobIds, emptyProfile } from "../../lib/mock-data";
import { newPublicId, randomToken, signToken } from "../utils";
import { requireAuth, toUserDto, type AuthedRequest } from "../middleware";

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again in 15 minutes." },
});

const signupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(6).max(72),
  role: z.enum(["seeker", "employer"]).default("seeker"),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const authRouter = Router();

authRouter.post("/signup", authLimiter, async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input." });
  }
  const { name, email, password, role } = parsed.data;
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ error: "An account with this email already exists." });

  const publicId = newPublicId("u");
  const verifyToken = randomToken();
  const user = await User.create({
    publicId,
    name,
    email: email.toLowerCase(),
    password: await bcrypt.hash(password, 10),
    role,
    emailVerified: false,
    verifyToken,
    profile: emptyProfile(),
  });

  const verifyUrl = `${process.env.CLIENT_URL || "http://localhost:3000"}/verify-email?token=${verifyToken}`;
  console.log(`[CareerPak] Verify email for ${email}: ${verifyUrl}`);

  const token = signToken({ id: user.publicId, role: user.role as "seeker" | "employer" });
  return res.status(201).json({
    token,
    user: toUserDto(user),
    message: "Account created. Check the server console for the email verification link (dev).",
  });
});

authRouter.post("/login", authLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Enter a valid email and password." });
  }
  const { email, password } = parsed.data;
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user) return res.status(401).json({ error: "Invalid email or password." });
  if (user.status === "suspended") {
    return res.status(403).json({ error: "This account is suspended. Contact CareerPak support." });
  }
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: "Invalid email or password." });

  const token = signToken({ id: user.publicId, role: user.role as "seeker" | "employer" | "admin" });
  return res.json({ token, user: toUserDto(user) });
});

authRouter.get("/me", requireAuth, async (req: AuthedRequest, res) => {
  const user = await User.findOne({ publicId: req.user!.id });
  if (!user) return res.status(404).json({ error: "User not found." });
  return res.json({ user: toUserDto(user), savedJobIds: user.savedJobIds });
});

authRouter.patch("/profile", requireAuth, async (req: AuthedRequest, res) => {
  const user = await User.findOne({ publicId: req.user!.id });
  if (!user) return res.status(404).json({ error: "User not found." });
  user.profile = { ...user.profile, ...req.body };
  await user.save();
  return res.json({ user: toUserDto(user) });
});

authRouter.post("/forgot-password", authLimiter, async (req, res) => {
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();
  if (!email) return res.status(400).json({ error: "Email is required." });
  const user = await User.findOne({ email });
  if (user) {
    user.resetToken = randomToken();
    user.resetTokenExpires = new Date(Date.now() + 1000 * 60 * 30);
    await user.save();
    const url = `${process.env.CLIENT_URL || "http://localhost:3000"}/reset-password?token=${user.resetToken}`;
    console.log(`[CareerPak] Password reset for ${email}: ${url}`);
  }
  return res.json({
    message: "If that email exists, a reset link was generated. Check the server console in development.",
  });
});

authRouter.post("/reset-password", authLimiter, async (req, res) => {
  const token = String(req.body?.token || "");
  const password = String(req.body?.password || "");
  if (!token || password.length < 6) {
    return res.status(400).json({ error: "Valid token and a password of at least 6 characters are required." });
  }
  const user = await User.findOne({
    resetToken: token,
    resetTokenExpires: { $gt: new Date() },
  }).select("+resetToken +resetTokenExpires +password");
  if (!user) return res.status(400).json({ error: "Reset link is invalid or expired." });
  user.password = await bcrypt.hash(password, 10);
  user.resetToken = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
  return res.json({ message: "Password updated. You can log in now." });
});

authRouter.get("/verify-email", async (req, res) => {
  const token = String(req.query.token || "");
  const user = await User.findOne({ verifyToken: token }).select("+verifyToken");
  if (!user) return res.status(400).json({ error: "Invalid verification link." });
  user.emailVerified = true;
  user.verifyToken = undefined;
  await user.save();
  return res.json({ message: "Email verified." });
});

authRouter.get("/bootstrap", requireAuth, async (req: AuthedRequest, res) => {
  const user = await User.findOne({ publicId: req.user!.id });
  if (!user) return res.status(404).json({ error: "User not found." });

  if (user.publicId === "u-seeker" && (!user.savedJobIds || user.savedJobIds.length === 0)) {
    user.savedJobIds = demoSavedJobIds;
    await user.save();
    const appCount = await Application.countDocuments({ userId: "u-seeker" });
    if (appCount === 0) {
      await Application.insertMany(demoApplications.map((a) => ({ ...a, publicId: a.id })));
    }
    const alertCount = await Alert.countDocuments({ userId: "u-seeker" });
    if (alertCount === 0) {
      await Alert.insertMany(demoAlerts.map((a) => ({ ...a, publicId: a.id })));
    }
  }

  const applications = await Application.find({ userId: user.publicId }).sort({ createdAt: -1 });
  const alerts = await Alert.find({ userId: user.publicId }).sort({ createdAt: -1 });
  return res.json({
    user: toUserDto(user),
    savedJobIds: user.savedJobIds,
    applications: applications.map((a) => ({
      id: a.publicId,
      jobId: a.jobId,
      userId: a.userId,
      status: a.status,
      appliedAt: a.appliedAt,
    })),
    alerts: alerts.map((a) => ({
      id: a.publicId,
      userId: a.userId,
      keyword: a.keyword,
      category: a.category,
      city: a.city,
      enabled: a.enabled,
    })),
  });
});
