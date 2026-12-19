import { academicCalendars, courses, degrees, programmes, sampleAwardees } from '@/data/academics'
import type {
  Course,
  CourseDetail,
  DegreeId,
  Department,
  DepartmentDetail,
  DepartmentWithCourses,
  Programme,
  StudentAwardee,
} from '@/types/academics'
import type { AcademicCalendar, AcademicYear } from '@/types/calendar'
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

// A department's student awardees (ranks, medals, prizes), the latest first.
// Backend later: GET /api/departments/:slug/awardees. Until then every department shows the same sample students, with
// its own name and one of its own programmes (UG or PG, as each sample student's level says).
export async function getDepartmentAwardees(department: DepartmentDetail): Promise<StudentAwardee[]> {
  const programmeAt = (level: DegreeId) =>
    department.courses.find((course) => course.degree.id === level)?.name ?? department.courses[0]?.name
  return sampleAwardees.map(({ level, ...awardee }) => ({
    ...awardee,
    department: department.title,
    programme: programmeAt(level),
  }))
}

// The academic years that have a calendar, the latest first: just their names and first months, for the year switcher.
// Backend later: GET /api/academic-calendar/years
export async function getAcademicYears(): Promise<AcademicYear[]> {
  return academicCalendars.map(({ year, firstMonth }) => ({ year, firstMonth }))
}

// One academic year's calendar (e.g. "2026-2027"): holidays, exams, meetings and events. Null if it has none.
// Backend later: GET /api/academic-calendar/:year
export async function getAcademicCalendar(year: string): Promise<AcademicCalendar | null> {
  return academicCalendars.find((calendar) => calendar.year === year) ?? null
}
