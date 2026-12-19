export type DegreeId = 'ug' | 'pg' | 'phd'

/** A level of study: UG, PG or Ph.D. */
export interface Degree {
  id: DegreeId
  /** Short form, e.g. "UG" */
  code: string
  /** Full name, e.g. "Undergraduate" */
  name: string
}

/** A programme such as B.Sc. or M.Com., awarded at one degree level. */
export interface Programme {
  id: string
  /** Short form, e.g. "B.Sc." */
  code: string
  /** Full name, e.g. "Bachelor of Science" */
  name: string
  degreeId: DegreeId
  /** Photo for the programme's card in the Academics menu. */
  imageUrl?: string
}

export type DepartmentCategoryId = 'aided' | 'self-finance'

export type StreamId = 'arts' | 'science' | 'languages'

/** The stream (subject group) a department belongs to: Arts, Science or Languages. */
export interface Stream {
  id: StreamId
  name: string
}

/** How a department is funded: Aided or Self-Finance. */
export interface DepartmentCategory {
  id: DepartmentCategoryId
  name: string
}

/** One programme taught by one department, e.g. "B.Sc. Computer Science". */
export interface Course {
  id: string
  name: string
  programmeId: string
  departmentId: string
  durationYears: number
  /** Number of seats; optional in the admin, so shown only when given. */
  intake?: number
  eligibility?: string
  /** A line or two about it. */
  description?: string
}

/**
 * A member of staff (a teacher, the library or the placement office), shown on a faculty card. The profile fields
 * after `isHead` are optional: their profile page shows only what is given.
 */
export interface StaffMember {
  id: string
  name: string
  designation: string
  qualification: string
  /** Main subject area; the admin does not record it. */
  specialization?: string
  experienceYears: number
  email: string
  /** Optional portrait; the initials are shown without one. */
  photoUrl?: string
  /** Marks the head of the department (or the librarian). */
  isHead?: boolean
  /** About them, one entry per paragraph. */
  about?: string[]
  phone?: string
  /** The year they joined the college. */
  joinedYear?: number
  education?: EducationEntry[]
  /** Subjects they teach. */
  subjects?: string[]
  researchInterests?: string[]
  publications?: Publication[]
  /** Awards, honours and other achievements. */
  achievements?: string[]
  /** Their CV (usually a PDF). */
  resumeUrl?: string
}

/** Where a member of staff works, as their profile page names it: a department, the library or the placement cell. */
export interface StaffUnit {
  /** Short name, e.g. "Commerce" or "Library". */
  name: string
  /** Full name, e.g. "PG & Research Department of Commerce". */
  title: string
  /** What it is, e.g. "Department"; the label of its line in the profile's key facts. */
  kind: string
  /** Its main page. */
  href: string
  /** The page listing its staff, and the text of the link back to it, e.g. "All faculty of Commerce". */
  staffHref: string
  staffLabel: string
  /** Breadcrumb steps between "Home" and the person, e.g. ["Academics", "Commerce", "Faculty"]. */
  trail: string[]
  /** Photo for the top of the profile page. */
  imageUrl?: string
}

/** A member of staff with where they work, for their profile page. */
export interface StaffProfile extends StaffMember {
  unit: StaffUnit
}

/** A degree in a teacher's education, e.g. Ph.D. from Bharathidasan University, 2008. */
export interface EducationEntry {
  degree: string
  institution?: string
  year?: number
}

/** A paper, book or chapter, e.g. in a journal. */
export interface Publication {
  title: string
  /** Where it appeared, e.g. "Indian Journal of Finance". */
  venue?: string
  year?: number
  /** Where it can be read online. */
  url?: string
}

/** A teacher in a department. */
export interface Faculty extends StaffMember {
  departmentId: string
}

export type ELearningType = 'course' | 'video' | 'library' | 'notes' | 'journals'

/** An online learning resource (recommended by a department, or an e-resource of the library). */
export interface ELearningResource {
  id: string
  title: string
  description: string
  type: ELearningType
  url: string
  /** Shown on the resource's card. */
  subject?: string
  author?: string
}

/** A student honoured for a rank, a medal, a prize or another achievement (a department's Student Awardees). */
export interface StudentAwardee {
  id: string
  name: string
  /** What the student won, e.g. "University Rank I & Gold Medal". */
  award: string
  /** The year of the award, e.g. 2025. */
  year: number
  /** The student's department, e.g. "Department of English". */
  department: string
  /** The student's programme, e.g. "BA English". */
  programme?: string
  /** What the award was for, in a sentence or two. */
  description: string
  photoUrl?: string
}

/** A lab, classroom or other facility of the department. */
export interface Facility {
  id: string
  name: string
  description: string
  imageUrl?: string
}

export interface Department {
  id: string
  /** URL-safe identifier, used in the page address. */
  slug: string
  /** Short name used in menus and breadcrumbs, e.g. "Commerce". */
  name: string
  /** Full heading, e.g. "PG & Research Department of Commerce". */
  title: string
  /** Aided or Self-Finance; the admin does not record it yet. */
  category?: DepartmentCategoryId
  /** Stream (subject group), used to arrange the departments in the Academics menu. */
  stream?: StreamId
  imageUrl?: string
  /** Small icon (PNG) shown beside the name in the Academics menu. */
  iconUrl?: string
  established?: number
  /** About text, one entry per paragraph. */
  about?: string[]
  /** About text written in the admin's editor, as HTML; cleaned before it is shown (see RichText). */
  descriptionHtml?: string
  vision?: string
  mission?: string[]
  eLearning?: ELearningResource[]
  infrastructure?: Facility[]
}

/** A course with its programme and degree attached. */
export interface CourseDetail extends Course {
  programme: Programme
  degree: Degree
}

/** A department and the courses it offers at one degree level (used on the Programmes page). */
export interface DepartmentWithCourses {
  department: Department
  courses: CourseDetail[]
}

/** Everything the department page shows: the department plus its faculty, courses and the lists of its tabs. */
export interface DepartmentDetail extends Department {
  eLearning: ELearningResource[]
  infrastructure: Facility[]
  faculty: Faculty[]
  courses: CourseDetail[]
}
