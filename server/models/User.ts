import mongoose from "mongoose";

const experienceSchema = new mongoose.Schema(
  {
    id: String,
    company: String,
    title: String,
    start: String,
    end: String,
    current: Boolean,
    summary: String,
  },
  { _id: false },
);

const educationSchema = new mongoose.Schema(
  {
    id: String,
    school: String,
    degree: String,
    field: String,
    year: String,
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    publicId: { type: String, unique: true, required: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["seeker", "employer", "admin"], default: "seeker" },
    status: { type: String, enum: ["active", "suspended"], default: "active" },
    companyId: { type: String, default: "" },
    emailVerified: { type: Boolean, default: false },
    verifyToken: { type: String, select: false },
    resetToken: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
    savedJobIds: { type: [String], default: [] },
    profile: {
      headline: { type: String, default: "" },
      city: { type: String, default: "Lahore" },
      phone: { type: String, default: "" },
      about: { type: String, default: "" },
      skills: { type: [String], default: [] },
      experience: { type: [experienceSchema], default: [] },
      education: { type: [educationSchema], default: [] },
      cvFileName: String,
    },
  },
  { timestamps: true },
);

export const User = mongoose.models.User || mongoose.model("User", userSchema);
