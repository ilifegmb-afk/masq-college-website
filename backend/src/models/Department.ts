import { Schema, model } from "mongoose";

// Same fields as the admin's department model (read only here)
const departmentSchema = new Schema(
  {
    // Small icon and the photo, as /uploads/department/... paths on the admin server
    icon: String,
    departmentImage: String,
    // Full name, e.g. "Department of Computer Application"
    name: String,
    slug: String,
    // About the department, as HTML from the admin's text editor
    description: String,
    // "arts", "science" or "language": the group it is listed under in the Academics menu
    category: String,
    // The teacher chosen as its head, if any
    headOfDepartment: { type: Schema.Types.ObjectId, ref: "Faculty" },
    isActive: Boolean,
  },
  { timestamps: true },
);

export const Department = model("Department", departmentSchema);
