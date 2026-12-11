import type { Department, Faculty } from './academics'
import type { TextWithDocuments } from './common'

/** The About text and documents, one entry per section of the About page. */
export interface AboutContent {
  aboutUs: TextWithDocuments
  founders: TextWithDocuments
  visionMission: TextWithDocuments
  leadership: TextWithDocuments
  faculty: TextWithDocuments
}

/** A member of the management or a college officer, e.g. the Principal. */
export interface Leader {
  id: string
  name: string
  /** e.g. "Principal" */
  role: string
  qualification?: string
  photoUrl?: string
  /** A message to visitors, one entry per paragraph. Leaders with a message are shown first, in full. */
  message?: string[]
  /** Shown on a large special card at the top (Chairman, Secretary, Principal...); the rest are normal cards. */
  featured?: boolean
}

/** A founder of the college. The first one in the list is shown largest, as the lead founder. */
export interface Founder {
  id: string
  name: string
  /** e.g. "Founder & First President" */
  role: string
  /** e.g. "1931 - 2009" */
  years?: string
  photoUrl?: string
  /** A saying or belief of theirs, shown in large type. */
  quote: string
  /** Their story, one entry per paragraph. */
  biography: string[]
  /** What they gave to the college, as short points. */
  contributions?: string[]
}

/** A figure from the founding of the college, e.g. 240 students in the first batch. Counts up on the Founders page. */
export interface FoundingFact {
  id: string
  value: number
  /** Shown right after the number, e.g. "+". */
  suffix?: string
  label: string
}

/** One step in the college's history, shown on the founders' timeline. */
export interface Milestone {
  id: string
  year: string
  title: string
  description?: string
}

/** A teacher with their department attached, as listed in the faculty directory. */
export interface FacultyWithDepartment extends Faculty {
  department: Department
}

/** Everything the About page shows. */
export interface AboutDetail {
  content: AboutContent
  founders: Founder[]
  foundingFacts: FoundingFact[]
  milestones: Milestone[]
  leaders: Leader[]
  faculty: FacultyWithDepartment[]
}
