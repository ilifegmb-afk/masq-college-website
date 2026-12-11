import { departments } from '@/data/academics'
import { admissionLanding, admissionsContent, courseFees } from '@/data/admissions'
import type { AdmissionLandingDetail, AdmissionsDetail } from '@/types/admissions'
import { coursesOf } from './academicsService'

// The admission text and documents, plus every course with its department and fee.
// Backend later: GET /api/admissions
export async function getAdmissions(): Promise<AdmissionsDetail> {
  const admissionCourses = departments.flatMap((department) =>
    coursesOf(department.id).map((course) => ({
      ...course,
      department,
      fee: courseFees.find((fee) => fee.courseId === course.id),
    })),
  )

  return { ...admissionsContent, courses: admissionCourses }
}

// The single Admission page (/admission) that every "Apply Online" link opens: campus photos, facilities, steps and
// dates, plus every course for its Programmes section.
// Backend later: GET /api/admissions/landing
export async function getAdmissionLanding(): Promise<AdmissionLandingDetail> {
  const { courses } = await getAdmissions()
  return { ...admissionLanding, courses }
}
