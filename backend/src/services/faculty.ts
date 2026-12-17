import type { Types } from "mongoose";
import "../models/Designation.js";
import { Faculty } from "../models/Faculty.js";
import { uploadUrl } from "./adminFiles.js";

// Reads the admin's faculty for the department pages, the About page's faculty directory and the profile pages.

/** A department, as much as is needed to find its teachers and its head. */
export interface DepartmentRef {
  _id: Types.ObjectId;
  headOfDepartment?: Types.ObjectId | null;
}

interface DesignationDoc {
  name?: string | null;
  code?: string | null;
  order?: number | null;
}

interface FacultyDoc {
  _id: Types.ObjectId;
  departmentId: Types.ObjectId;
  facultyName?: string | null;
  image?: string | null;
  designation?: DesignationDoc | null;
  qualification?: string | null;
  experience?: number | null;
  email?: string | null;
  phone?: string | null;
  profile?: string | null;
  joiningYear?: number | null;
  education?: { qualification?: string | null; university?: string | null; passedYear?: number | null }[];
  awards?: { title?: string | null; awardedBy?: string | null; year?: number | null }[];
  publications?: { title?: string | null; publisher?: string | null; year?: number | null; link?: string | null }[];
  researchInterests?: string[];
  subjectsTaught?: string[];
  resume?: string | null;
  displayOrder?: number | null;
}

// Everything but the employee id, which is not shown
const FACULTY_FIELDS =
  "departmentId facultyName image designation qualification experience email phone profile joiningYear education " +
  "awards publications researchInterests subjectsTaught resume displayOrder";

/** The text of a list without its empty entries; nothing when none are left. */
const texts = (list?: (string | null | undefined)[]) => {
  const items = (list ?? []).map((item) => item?.trim() ?? "").filter(Boolean);
  return items.length ? items : undefined;
};

/** A web address the page can link to (http or https only); nothing otherwise. */
const webLink = (link?: string | null) => (link && /^https?:\/\//i.test(link.trim()) ? link.trim() : undefined);

// Same shape as Faculty in frontend/src/types/academics.ts. Lists and optional details are sent only when they have
// something in them, so the profile page leaves their sections out.
const toMember = (doc: FacultyDoc, isHead: boolean) => {
  const photoUrl = uploadUrl(doc.image);
  const resumeUrl = uploadUrl(doc.resume);
  const phone = doc.phone?.trim();
  // The admin's profile is plain text: one paragraph per line
  const about = texts(doc.profile?.split(/\r?\n/));
  const education = (doc.education ?? []).flatMap((entry) => {
    const degree = entry.qualification?.trim();
    const institution = entry.university?.trim();
    return degree ? [{ degree, ...(institution ? { institution } : {}), ...(entry.passedYear ? { year: entry.passedYear } : {}) }] : [];
  });
  const publications = (doc.publications ?? []).flatMap((entry) => {
    const title = entry.title?.trim();
    const venue = entry.publisher?.trim();
    const url = webLink(entry.link);
    return title ? [{ title, ...(venue ? { venue } : {}), ...(entry.year ? { year: entry.year } : {}), ...(url ? { url } : {}) }] : [];
  });
  // e.g. "Best Teacher Award, Government of Tamil Nadu (2020)"
  const achievements = texts(
    (doc.awards ?? []).map((award) =>
      award.title?.trim()
        ? `${award.title.trim()}${award.awardedBy?.trim() ? `, ${award.awardedBy.trim()}` : ""}${award.year ? ` (${award.year})` : ""}`
        : "",
    ),
  );
  const subjects = texts(doc.subjectsTaught);
  const researchInterests = texts(doc.researchInterests);

  return {
    id: doc._id.toString(),
    departmentId: doc.departmentId.toString(),
    name: doc.facultyName?.trim() ?? "",
    designation: doc.designation?.name?.trim() ?? "",
    qualification: doc.qualification?.trim() ?? "",
    experienceYears: doc.experience ?? 0,
    email: doc.email?.trim() ?? "",
    ...(phone ? { phone } : {}),
    ...(photoUrl ? { photoUrl } : {}),
    ...(isHead ? { isHead } : {}),
    ...(about ? { about } : {}),
    ...(doc.joiningYear ? { joinedYear: doc.joiningYear } : {}),
    ...(education.length ? { education } : {}),
    ...(subjects ? { subjects } : {}),
    ...(researchInterests ? { researchInterests } : {}),
    ...(publications.length ? { publications } : {}),
    ...(achievements ? { achievements } : {}),
    ...(resumeUrl ? { resumeUrl } : {}),
  };
};

export type FacultyMember = ReturnType<typeof toMember>;

/**
 * The switched-on teachers of these departments (or only the one with `memberId`), in the admin's display order, then
 * by designation (Professor before Assistant Professor) and name. Each department's head is marked: the teacher the
 * admin chose as its head, else its first teacher with the HOD designation.
 */
export const findFaculty = async (departments: DepartmentRef[], memberId?: string): Promise<FacultyMember[]> => {
  const docs = await Faculty.find({
    isActive: true,
    departmentId: { $in: departments.map((department) => department._id) },
    ...(memberId ? { _id: memberId } : {}),
  })
    .select(FACULTY_FIELDS)
    .populate("designation", "name code order")
    .lean<FacultyDoc[]>();

  docs.sort(
    (a, b) =>
      (a.displayOrder ?? 0) - (b.displayOrder ?? 0) ||
      (a.designation?.order ?? Infinity) - (b.designation?.order ?? Infinity) ||
      (a.facultyName ?? "").localeCompare(b.facultyName ?? ""),
  );

  const heads = new Set(
    departments.flatMap((department) => {
      const ofDepartment = docs.filter((doc) => doc.departmentId.equals(department._id));
      const head =
        ofDepartment.find((doc) => department.headOfDepartment && doc._id.equals(department.headOfDepartment)) ??
        ofDepartment.find((doc) => doc.designation?.code === "hod");
      return head ? [head._id.toString()] : [];
    }),
  );

  return docs.map((doc) => toMember(doc, heads.has(doc._id.toString())));
};
