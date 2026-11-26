import { departments } from '@/data/academics'
import { admissionsContent, courseFees } from '@/data/admissions'
import type { AdmissionsDetail } from '@/types/admissions'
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
