import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    publicId: { type: String, unique: true, required: true },
    jobId: { type: String, required: true },
    userId: { type: String, required: true },
    status: {
      type: String,
      enum: ["applied", "shortlisted", "interview", "rejected", "hired"],
      default: "applied",
    },
    appliedAt: { type: String, required: true },
    note: { type: String, default: "" },
    interviewAt: { type: String, default: "" },
  },
  { timestamps: true },
);

applicationSchema.index({ jobId: 1, userId: 1 }, { unique: true });

export const Application =
  mongoose.models.Application || mongoose.model("Application", applicationSchema);
