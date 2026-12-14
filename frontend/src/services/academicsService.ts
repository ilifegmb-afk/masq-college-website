import { academicCalendar, courses, degrees, departments, faculty, programmes } from '@/data/academics'
import type { CourseDetail, DegreeId, DepartmentDetail, DepartmentWithCourses } from '@/types/academics'
import type { AcademicCalendar } from '@/types/calendar'

// Mock-only helper: a department's courses, each with its programme and degree attached.
export function coursesOf(departmentId: string): CourseDetail[] {
  return courses
    .filter((course) => course.departmentId === departmentId)
    .flatMap((course) => {
      const programme = programmes.find((item) => item.id === course.programmeId)
      const degree = degrees.find((item) => item.id === programme?.degreeId)
      return programme && degree ? [{ ...course, programme, degree }] : []
    })
}

// One department with its faculty and courses, or null when the slug is unknown.
// Backend later: GET /api/departments/:slug
export async function getDepartment(slug: string): Promise<DepartmentDetail | null> {
  const department = departments.find((item) => item.slug === slug)
  if (!department) return null

  const teachers = faculty.filter((member) => member.departmentId === department.id)

  return {
    ...department,
    // Mock only: a sample subject and author for e-content that has none; the
    // backend will send the real ones.
    eLearning: department.eLearning.map((resource, index) => ({
      ...resource,
      subject: resource.subject ?? department.name,
      author: resource.author ?? teachers[index % teachers.length]?.name ?? `${department.name} faculty`,
    })),
    faculty: teachers,
    courses: coursesOf(department.id),
  }
}

// Every department that offers courses at the given degree (UG, PG or Ph.D.), with those courses.
// Backend later: GET /api/courses?degree=ug
export async function getCoursesByDegree(degreeId: DegreeId): Promise<DepartmentWithCourses[]> {
  return departments
    .map((department) => ({
      department,
      courses: coursesOf(department.id).filter((course) => course.degree.id === degreeId),
    }))
    .filter((item) => item.courses.length > 0)
}

// The academic calendar of the current year: holidays, exams, meetings and events.
// Backend later: GET /api/academic-calendar
export async function getAcademicCalendar(): Promise<AcademicCalendar> {
  return academicCalendar
}
