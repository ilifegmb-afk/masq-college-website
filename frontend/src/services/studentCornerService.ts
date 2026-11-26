import { busRoutes, studentCornerContent } from '@/data/studentCorner'
import type { StudentCornerDetail } from '@/types/studentCorner'

// The Student Corner text and documents, and the college bus routes.
// Backend later: GET /api/student-corner
export async function getStudentCorner(): Promise<StudentCornerDetail> {
  return { content: studentCornerContent, busRoutes }
}
