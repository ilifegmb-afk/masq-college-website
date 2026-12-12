import type { CourseDetail, Department } from './academics'
import type { LinkItem, Photo, TextWithDocuments } from './common'

/** The admission text and documents the college writes, one entry per section of the page. */
export interface AdmissionsContent {
  guidance: TextWithDocuments
  programmes: TextWithDocuments
  eligibility: TextWithDocuments
  fees: TextWithDocuments
  instructions: TextWithDocuments
}

/** Yearly fee of one course, in the institute's currency. */
export interface CourseFee {
  courseId: string
  tuitionFee: number
  /** Lab, library, exam and other fees. */
  otherFees: number
}

/** A course as listed on the admission pages: with its department and (if set) its fee. */
export interface AdmissionCourse extends CourseDetail {
  department: Department
  fee?: CourseFee
}

/** Everything the Admissions page shows. */
export interface AdmissionsDetail extends AdmissionsContent {
  courses: AdmissionCourse[]
}

// ---------- The Admission page (/admission) ----------

/** Icons for the facilities on the Admission page. */
export type FacilityIconName = 'library' | 'sports' | 'transport' | 'hostel' | 'labs' | 'cafeteria'

/** A facility shown on the Admission page, e.g. the library. */
export interface CampusFacility {
  id: string
  icon: FacilityIconName
  title: string
  description: string
  /** Short points, one line each. */
  points: string[]
  image: Photo
  /** A page with more about it, e.g. the Library page. */
  link?: LinkItem
}

/** One step of applying, e.g. "Apply online". */
export interface AdmissionStep {
  title: string
  description: string
}

/** An important date, e.g. { label: 'Last date for UG applications', value: '31 May' }. */
export interface AdmissionDate {
  label: string
  value: string
}

/** The single Admission page that every "Apply Online" link opens: the campus, its facilities and how to apply. */
export interface AdmissionLanding {
  /** The academic year admissions are open for, e.g. "2026-27". */
  session: string
  /** The online application form, which every Apply Now button opens in a new tab. */
  applyUrl: string
  hero: {
    /** The page's heading, shown over the video. */
    title: string
    /** The campus video that fills the top of the page, played on a loop without sound. It should be a web-ready MP4
     * (H.264, "fast start"), so it begins playing before it has fully downloaded. */
    videoUrl: string
  }
  /** Photos for the two drifting rows of the campus-life section. */
  campusPhotos: Photo[][]
  facilities: CampusFacility[]
  steps: AdmissionStep[]
  dates: AdmissionDate[]
  /** The line under each section's title. */
  intros: {
    campus: string
    facilities: string
    programmes: string
    steps: string
  }
  /** The closing band. */
  closing: {
    title: string
    description: string
  }
}

/** Everything the Admission page shows: its content and every course. */
export interface AdmissionLandingDetail extends AdmissionLanding {
  courses: AdmissionCourse[]
}
