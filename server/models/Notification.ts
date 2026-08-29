import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    publicId: { type: String, unique: true, required: true },
    userId: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ["application", "status", "alert", "system"],
      default: "system",
    },
    title: { type: String, required: true },
    body: { type: String, required: true },
    link: { type: String, default: "" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Notification =
  mongoose.models.Notification || mongoose.model("Notification", notificationSchema);
