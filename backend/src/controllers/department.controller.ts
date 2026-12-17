import type { Request, Response } from "express";
import type { Types } from "mongoose";
import { AcademicYear } from "../models/AcademicYear.js";
import { Department } from "../models/Department.js";
import { DepartmentInfrastructure } from "../models/DepartmentInfrastructure.js";
import { Program } from "../models/Program.js";
import { uploadUrl } from "../services/adminFiles.js";
import { findFaculty } from "../services/faculty.js";

export interface DepartmentDoc {
  _id: Types.ObjectId;
  icon?: string | null;
  departmentImage?: string | null;
  name?: string | null;
  slug?: string | null;
  description?: string | null;
  category?: string | null;
  headOfDepartment?: Types.ObjectId | null;
}

interface ProgramDoc {
  _id: Types.ObjectId;
  departmentId: Types.ObjectId;
  programName?: string | null;
  programCode?: string | null;
  level?: string | null;
  duration?: number | null;
  seats?: number | null;
  description?: string | null;
}

interface InfrastructureDoc {
  _id: Types.ObjectId;
  name?: string | null;
  description?: string | null;
  image?: string | null;
  academicYearId?: Types.ObjectId | null;
}

interface AcademicYearDoc {
  _id: Types.ObjectId;
  startDate?: Date | null;
  isCurrent?: boolean | null;
}

/** The admin's department category, as the website's stream (the Academics menu's groups). */
const STREAMS: Record<string, string> = { arts: "arts", science: "science", language: "languages" };

/** The admin's program level, as the website's degree id, in the order the website lists them. */
const DEGREES: Record<string, string> = { UG: "ug", PG: "pg", PhD: "phd" };
const LEVEL_ORDER = Object.keys(DEGREES);

export const DEPARTMENT_LIST_FIELDS = "name slug category icon departmentImage headOfDepartment";
const PROGRAM_FIELDS = "departmentId programName programCode level duration seats description";

/** The short name for menus and breadcrumbs: "Department of Computer Application" -> "Computer Application". */
const shortNameOf = (title: string) => title.replace(/^.*\bdepartment\s+of\s+/i, "").trim() || title;

// Same shape as Department in frontend/src/types/academics.ts
export const toDepartment = (doc: DepartmentDoc) => {
  const title = doc.name?.trim() ?? "";
  const stream = doc.category ? STREAMS[doc.category] : undefined;
  const imageUrl = uploadUrl(doc.departmentImage);
  const iconUrl = uploadUrl(doc.icon);

  return {
    id: doc._id.toString(),
    slug: doc.slug ?? "",
    name: shortNameOf(title),
    title,
    ...(stream ? { stream } : {}),
    ...(imageUrl ? { imageUrl } : {}),
    ...(iconUrl ? { iconUrl } : {}),
  };
};

// Same shape as Course in frontend/src/types/academics.ts, with its programme (the frontend adds the degree). The
// admin's program is one department's course: its code and name stand for the programme too.
const toCourse = (program: ProgramDoc) => {
  const name = program.programName?.trim() ?? "";
  const code = program.programCode?.trim() || name;
  const description = program.description?.trim();

  return {
    id: program._id.toString(),
    name,
    programmeId: code,
    departmentId: program.departmentId.toString(),
    durationYears: program.duration ?? 0,
    // Seats are optional in the admin: sent only when set
    ...(program.seats ? { intake: program.seats } : {}),
    ...(description ? { description } : {}),
    programme: { id: code, code, name, degreeId: DEGREES[program.level ?? ""] },
  };
};

/** The switched-on programs of these departments, UG first, then PG and Ph.D., each A-Z. */
const findCourses = async (departmentIds: Types.ObjectId[]) => {
  const programs = await Program.find({ isActive: true, departmentId: { $in: departmentIds } })
    .select(PROGRAM_FIELDS)
    .lean<ProgramDoc[]>();

  return programs
    .filter((program) => program.level && DEGREES[program.level])
    .sort(
      (a, b) =>
        LEVEL_ORDER.indexOf(a.level ?? "") - LEVEL_ORDER.indexOf(b.level ?? "") ||
        (a.programName ?? "").localeCompare(b.programName ?? ""),
    )
    .map(toCourse);
};

// Same shape as Facility in frontend/src/types/academics.ts
const toFacility = (doc: InfrastructureDoc) => {
  const imageUrl = uploadUrl(doc.image);
  return {
    id: doc._id.toString(),
    name: doc.name?.trim() ?? "",
    description: doc.description?.trim() ?? "",
    ...(imageUrl ? { imageUrl } : {}),
  };
};

/**
 * The department's labs and other facilities, in the order they were added. The admin keeps one list per academic
 * year: this is the current year's list, or, until that is filled in, the latest year's the department has.
 */
const findInfrastructure = async (departmentId: Types.ObjectId) => {
  const docs = await DepartmentInfrastructure.find({ departmentId })
    .select("name description image academicYearId")
    .sort({ createdAt: 1 })
    .lean<InfrastructureDoc[]>();
  if (!docs.length) return [];

  const years = await AcademicYear.find({ _id: { $in: docs.map((doc) => doc.academicYearId) }, isActive: true })
    .select("startDate isCurrent")
    .sort({ startDate: -1 })
    .lean<AcademicYearDoc[]>();
  const year = years.find((item) => item.isCurrent) ?? years[0];

  return year ? docs.filter((doc) => doc.academicYearId?.equals(year._id)).map(toFacility) : [];
};

// GET /api/departments: every switched-on department, A-Z by its short name, with its switched-on programs. For the
// Academics menu, the departments dropdown and the Programmes page.
const getDepartments = async (_req: Request, res: Response) => {
  const docs = await Department.find({ isActive: true }).select(DEPARTMENT_LIST_FIELDS).lean<DepartmentDoc[]>();
  const courses = await findCourses(docs.map((doc) => doc._id));

  const items = docs
    .map((doc) => ({
      department: toDepartment(doc),
      courses: courses.filter((course) => course.departmentId === doc._id.toString()),
    }))
    .sort((a, b) => a.department.name.localeCompare(b.department.name));

  res.json({ items });
};

// GET /api/departments/:slug: one switched-on department for its page, with its about text (HTML from the admin's
// editor; the website cleans it before showing it), its programs, its teachers (the head marked) and its
// infrastructure. E-learning is not kept in the admin: the page shows it as coming soon.
const getDepartment = async (req: Request<{ slug: string }>, res: Response) => {
  const doc = await Department.findOne({ slug: req.params.slug.toLowerCase(), isActive: true })
    .select(`${DEPARTMENT_LIST_FIELDS} description`)
    .lean<DepartmentDoc>();
  if (!doc) {
    res.status(404).json({ message: "Department not found" });
    return;
  }

  const descriptionHtml = doc.description?.trim();
  const [courses, faculty, infrastructure] = await Promise.all([
    findCourses([doc._id]),
    findFaculty([doc]),
    findInfrastructure(doc._id),
  ]);
  res.json({
    ...toDepartment(doc),
    ...(descriptionHtml ? { descriptionHtml } : {}),
    courses,
    faculty,
    eLearning: [],
    infrastructure,
  });
};

export default { getDepartments, getDepartment };
