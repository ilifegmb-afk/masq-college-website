import { aboutContent, founders, foundingFacts, leaders, milestones } from '@/data/about'
import type { AboutDetail, FacultyWithDepartment } from '@/types/about'
import { api } from './api'

// The About text, the management and officers (still sample data), and every teacher with their department
// (departments A-Z, each with its head first) from GET /api/faculty.
export async function getAbout(): Promise<AboutDetail> {
  const { data } = await api.get<{ items: FacultyWithDepartment[] }>('/faculty')

  return { content: aboutContent, founders, foundingFacts, milestones, leaders, faculty: data.items }
}
