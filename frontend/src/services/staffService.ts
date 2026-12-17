import { libraryStaff } from '@/data/library'
import { placementTeam } from '@/data/placement'
import type { FacultyWithDepartment } from '@/types/about'
import type { StaffProfile, StaffUnit } from '@/types/academics'
import { ApiError, api } from './api'

const libraryUnit: StaffUnit = {
  name: 'Library',
  title: 'College Library',
  kind: 'Section',
  href: '/library',
  staffHref: '/library/faculty',
  staffLabel: 'All library staff',
  trail: ['Library', 'Faculty'],
  imageUrl: '/images/library/reading.jpg',
}

const placementUnit: StaffUnit = {
  name: 'Placement Cell',
  title: 'Placement Cell',
  kind: 'Section',
  href: '/placement',
  staffHref: '/placement/faculty',
  staffLabel: 'All placement office faculty',
  trail: ['Placement', 'Placement Office Faculty'],
  imageUrl: '/images/placement/interview.jpg',
}

// One member of staff (a teacher, library staff or the placement team) with where they work, for their profile page,
// or null when the id is unknown. Library and placement staff are still sample data; teachers come from
// GET /api/faculty/:id.
export async function getStaffProfile(id: string): Promise<StaffProfile | null> {
  const librarian = libraryStaff.find((item) => item.id === id)
  if (librarian) return { ...librarian, unit: libraryUnit }

  const placementMember = placementTeam.find((item) => item.id === id)
  if (placementMember) return { ...placementMember, unit: placementUnit }

  try {
    const { data } = await api.get<FacultyWithDepartment>(`/faculty/${encodeURIComponent(id)}`)
    const { department, ...teacher } = data
    const departmentHref = `/academics/departments/${department.slug}`
    return {
      ...teacher,
      unit: {
        name: department.name,
        title: department.title,
        kind: 'Department',
        href: departmentHref,
        staffHref: `${departmentHref}/faculty`,
        staffLabel: `All faculty of ${department.name}`,
        trail: ['Academics', department.name, 'Faculty'],
        imageUrl: department.imageUrl,
      },
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}
