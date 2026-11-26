import { departments, faculty } from '@/data/academics'
import { deanOfResearch, phdGuides, researchContent, researchProducts } from '@/data/research'
import type { ResearchDetail } from '@/types/research'
import { getCoursesByDegree } from './academicsService'

// Research text, research centres (departments with a Ph.D.), the Dean, Ph.D. guides and research outputs.
// Backend later: GET /api/research
export async function getResearch(): Promise<ResearchDetail> {
  const guides = phdGuides.flatMap((guide) => {
    const member = faculty.find((item) => item.id === guide.facultyId)
    const department = departments.find((item) => item.id === member?.departmentId)
    return member && department ? [{ ...guide, member, department }] : []
  })

  return {
    content: researchContent,
    centres: await getCoursesByDegree('phd'),
    dean: deanOfResearch,
    guides,
    products: researchProducts,
  }
}
