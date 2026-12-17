import { Schema, model } from "mongoose";

// Same fields as the admin's designation model (read only here): the fixed list of job titles, e.g. "Professor".
const designationSchema = new Schema(
  {
    name: String,
    // e.g. "hod" for "Head of Department (HOD)"
    code: String,
    category: String,
    order: Number,
    isActive: Boolean,
  },
  { timestamps: true },
);

export const Designation = model("Designation", designationSchema);
