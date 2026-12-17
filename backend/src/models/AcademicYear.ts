import { Schema, model } from "mongoose";

// Same fields as the admin's academic year model (read only here), e.g. "2026-2027".
const academicYearSchema = new Schema(
  {
    academicYear: String,
    startDate: Date,
    endDate: Date,
    // The one the college is in now
    isCurrent: Boolean,
    isActive: Boolean,
  },
  { timestamps: true },
);

export const AcademicYear = model("AcademicYear", academicYearSchema);
