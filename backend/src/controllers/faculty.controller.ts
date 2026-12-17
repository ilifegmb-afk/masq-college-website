import type { Request, Response } from "express";
import { isValidObjectId, type Types } from "mongoose";
import { Department } from "../models/Department.js";
import { Faculty } from "../models/Faculty.js";
import { findFaculty } from "../services/faculty.js";
import { DEPARTMENT_LIST_FIELDS, toDepartment, type DepartmentDoc } from "./department.controller.js";

// GET /api/faculty: every switched-on teacher of a switched-on department, with the department, for the About page's
// faculty directory. Departments A-Z, each with its head first.
const getFacultyList = async (_req: Request, res: Response) => {
  const departments = (await Department.find({ isActive: true }).select(DEPARTMENT_LIST_FIELDS).lean<DepartmentDoc[]>())
    .map((doc) => ({ doc, department: toDepartment(doc) }))
    .sort((a, b) => a.department.name.localeCompare(b.department.name));
  const members = await findFaculty(departments.map(({ doc }) => doc));

  const items = departments.flatMap(({ department }) =>
    members
      .filter((member) => member.departmentId === department.id)
      .sort((a, b) => Number(b.isHead ?? false) - Number(a.isHead ?? false))
      .map((member) => ({ ...member, department })),
  );

  res.json({ items });
};

// GET /api/faculty/:id: one switched-on teacher of a switched-on department, with the department, for their profile
// page.
const getFacultyMember = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params;
  const found = isValidObjectId(id)
    ? await Faculty.findOne({ _id: id, isActive: true }).select("departmentId").lean<{ departmentId: Types.ObjectId }>()
    : null;
  const doc = found
    ? await Department.findOne({ _id: found.departmentId, isActive: true })
        .select(DEPARTMENT_LIST_FIELDS)
        .lean<DepartmentDoc>()
    : null;
  const [member] = doc ? await findFaculty([doc], id) : [];
  if (!doc || !member) {
    res.status(404).json({ message: "Faculty member not found" });
    return;
  }

  res.json({ ...member, department: toDepartment(doc) });
};

export default { getFacultyList, getFacultyMember };
