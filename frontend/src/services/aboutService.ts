import { aboutContent, founders, foundingFacts, leaders, milestones } from '@/data/about'
import { departments, faculty } from '@/data/academics'
import type { AboutDetail } from '@/types/about'

// The About text, the management and officers, and every teacher with their department (heads first).
// Backend later: GET /api/about
export async function getAbout(): Promise<AboutDetail> {
  const allFaculty = departments.flatMap((department) =>
    faculty
      .filter((member) => member.departmentId === department.id)
      .sort((a, b) => Number(b.isHead ?? false) - Number(a.isHead ?? false))
      .map((member) => ({ ...member, department })),
  )

  return { content: aboutContent, founders, foundingFacts, milestones, leaders, faculty: allFaculty }
}
