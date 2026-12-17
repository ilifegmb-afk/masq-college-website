import { Schema, model } from "mongoose";

// Same fields as the admin's faculty model (read only here). The employee id is left out: it is not shown.
const facultySchema = new Schema(
  {
    facultyName: String,
    // Portrait, as an /uploads/faculty/... path on the admin server
    image: String,
    designation: { type: Schema.Types.ObjectId, ref: "Designation" },
    departmentId: { type: Schema.Types.ObjectId, ref: "Department" },
    qualification: String,
    // Years of experience
    experience: Number,
    email: String,
    phone: String,
    // About them, as plain text
    profile: String,
    joiningYear: Number,
    education: [{ _id: false, qualification: String, university: String, passedYear: Number }],
    awards: [{ _id: false, title: String, awardedBy: String, year: Number }],
    publications: [{ _id: false, title: String, publisher: String, year: Number, link: String }],
    researchInterests: [String],
    subjectsTaught: [String],
    // CV, as an /uploads/faculty/... path
    resume: String,
    resumeName: String,
    // Lower first in the department's list
    displayOrder: Number,
    isActive: Boolean,
  },
  { timestamps: true },
);

export const Faculty = model("Faculty", facultySchema);
