import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
  {
    publicId: { type: String, unique: true, required: true },
    userId: { type: String, required: true },
    keyword: { type: String, required: true },
    category: { type: String, default: "all" },
    city: { type: String, default: "all" },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Alert = mongoose.models.Alert || mongoose.model("Alert", alertSchema);
