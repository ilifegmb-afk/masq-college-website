import { academicCalendar, courses, degrees, programmes } from '@/data/academics'
import type {
  Course,
  CourseDetail,
  DegreeId,
  Department,
  DepartmentDetail,
  DepartmentWithCourses,
  Programme,
} from '@/types/academics'
import type { AcademicCalendar } from '@/types/calendar'
import { ApiError, api } from './api'

// Mock-only helper: a department's courses, each with its programme and degree attached. Still used by the pages that
// show the sample departments (admissions).
export function coursesOf(departmentId: string): CourseDetail[] {
  return courses
    .filter((course) => course.departmentId === departmentId)
    .flatMap((course) => {
      const programme = programmes.find((item) => item.id === course.programmeId)
      const degree = degrees.find((item) => item.id === programme?.degreeId)
      return programme && degree ? [{ ...course, programme, degree }] : []
    })
}

/** A course as the backend sends it: with its programme, but not its degree (added here, from data/academics). */
type CourseFromApi = Course & { programme: Programme }

/** Attaches each course's degree (UG, PG or Ph.D.); a course at a degree the site does not list is left out. */
const withDegrees = (list: CourseFromApi[]): CourseDetail[] =>
  list.flatMap((course) => {
    const degree = degrees.find((item) => item.id === course.programme.degreeId)
    return degree ? [{ ...course, degree }] : []
  })

// GET /api/departments: the admin's switched-on departments, A-Z, each with its switched-on programmes (UG first).
export async function getDepartments(): Promise<DepartmentWithCourses[]> {
  const { data } = await api.get<{ items: { department: Department; courses: CourseFromApi[] }[] }>('/departments')
  return data.items.map((item) => ({ department: item.department, courses: withDegrees(item.courses) }))
}

// GET /api/departments/:slug: one department with its programmes, for its page; null when there is no such department.
export async function getDepartment(slug: string): Promise<DepartmentDetail | null> {
  try {
    const { data } = await api.get<Omit<DepartmentDetail, 'courses'> & { courses: CourseFromApi[] }>(
      `/departments/${encodeURIComponent(slug)}`,
    )
    return { ...data, courses: withDegrees(data.courses) }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}

// Every department that offers courses at the given degree (UG, PG or Ph.D.), with those courses.
export async function getCoursesByDegree(degreeId: DegreeId): Promise<DepartmentWithCourses[]> {
  return (await getDepartments())
    .map((item) => ({ ...item, courses: item.courses.filter((course) => course.degree.id === degreeId) }))
    .filter((item) => item.courses.length > 0)
}

// The academic calendar of the current year: holidays, exams, meetings and events.
// Backend later: GET /api/academic-calendar
export async function getAcademicCalendar(): Promise<AcademicCalendar> {
  return academicCalendar
}
