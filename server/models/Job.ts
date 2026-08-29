import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    publicId: { type: String, unique: true, required: true },
    slug: { type: String, unique: true, required: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    companyId: { type: String, required: true },
    postedBy: { type: String, default: "" },
    category: {
      type: String,
      enum: ["government", "banking", "it", "internship", "healthcare", "education"],
      required: true,
    },
    city: { type: String, required: true },
    type: { type: String, enum: ["full-time", "part-time", "remote", "internship"], required: true },
    experience: {
      type: String,
      enum: ["internship", "entry", "mid", "senior", "executive"],
      required: true,
    },
    salaryMin: Number,
    salaryMax: Number,
    postedAt: { type: String, required: true },
    deadline: { type: String, required: true },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["open", "closed"], default: "open" },
    moderation: {
      type: String,
      enum: ["approved", "pending", "flagged", "rejected"],
      default: "approved",
    },
    description: { type: String, required: true },
    requirements: { type: [String], default: [] },
    responsibilities: { type: [String], default: [] },
    tags: { type: [String], default: [] },
  },
  { timestamps: true },
);

jobSchema.index({ title: "text", description: "text", tags: "text", city: "text" });

export const Job = mongoose.models.Job || mongoose.model("Job", jobSchema);
