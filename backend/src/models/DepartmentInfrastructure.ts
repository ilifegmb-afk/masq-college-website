import { Schema, model } from "mongoose";

// Same fields as the admin's department infrastructure model (read only here). The admin keeps one list per academic
// year.
const departmentInfrastructureSchema = new Schema(
  {
    departmentId: { type: Schema.Types.ObjectId, ref: "Department" },
    name: String,
    description: String,
    // Photo, as an /uploads/infrastructure/... path on the admin server
    image: String,
    academicYearId: { type: Schema.Types.ObjectId, ref: "AcademicYear" },
  },
  { timestamps: true },
);

export const DepartmentInfrastructure = model("DepartmentInfrastructure", departmentInfrastructureSchema);
