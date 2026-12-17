import { Schema, model } from "mongoose";

// Same fields as the admin's program model (read only here)
const programSchema = new Schema(
  {
    departmentId: { type: Schema.Types.ObjectId, ref: "Department" },
    // e.g. "Bachelor of Computer Application", "BCA"
    programName: String,
    programCode: String,
    // "UG", "PG" or "PhD"
    level: String,
    // In years
    duration: Number,
    // Optional number of seats; null when not set
    seats: Number,
    description: String,
    isActive: Boolean,
  },
  { timestamps: true },
);

export const Program = model("Program", programSchema);
