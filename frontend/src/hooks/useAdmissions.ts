import { getAdmissions } from '@/services/admissionsService'
import { useAsync } from './useAsync'

/** Loads the admission text, documents, courses and fees. */
export function useAdmissions() {
  return useAsync(getAdmissions, { cacheKey: 'admissions' })
}
