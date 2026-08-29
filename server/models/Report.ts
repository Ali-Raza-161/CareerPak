import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    publicId: { type: String, unique: true, required: true },
    reporterId: { type: String, required: true },
    targetType: { type: String, enum: ["job", "user", "company"], required: true },
    targetId: { type: String, required: true },
    reason: { type: String, required: true, maxlength: 400 },
    status: { type: String, enum: ["open", "resolved"], default: "open" },
  },
  { timestamps: true },
);

export const Report = mongoose.models.Report || mongoose.model("Report", reportSchema);
