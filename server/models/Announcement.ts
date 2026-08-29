import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema(
  {
    publicId: { type: String, unique: true, required: true },
    title: { type: String, required: true, maxlength: 120 },
    body: { type: String, required: true, maxlength: 400 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Announcement =
  mongoose.models.Announcement || mongoose.model("Announcement", announcementSchema);
