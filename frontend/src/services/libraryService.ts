import { departments } from '@/data/academics'
import { bookHoldings, eResources, journals, libraryContent, libraryStaff } from '@/data/library'
import type { LibraryDetail } from '@/types/library'

// The library text and documents, staff, books per department, journals and e-resources.
// Backend later: GET /api/library
export async function getLibrary(): Promise<LibraryDetail> {
  const departmentOf = (id?: string) => departments.find((department) => department.id === id)

  return {
    content: libraryContent,
    staff: libraryStaff,
    holdings: bookHoldings.flatMap((holding) => {
      const department = departmentOf(holding.departmentId)
      return department ? [{ ...holding, department }] : []
    }),
    journals: journals.map((journal) => ({ ...journal, department: departmentOf(journal.departmentId) })),
    eResources,
  }
}
