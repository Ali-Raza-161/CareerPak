import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    publicId: { type: String, unique: true, required: true },
    slug: { type: String, unique: true, required: true },
    name: { type: String, required: true },
    initials: String,
    industry: String,
    city: String,
    website: String,
    employees: String,
    about: String,
    verified: { type: Boolean, default: false },
    color: String,
    ownerId: { type: String, default: "" },
  },
  { timestamps: true },
);

export const Company = mongoose.models.Company || mongoose.model("Company", companySchema);
