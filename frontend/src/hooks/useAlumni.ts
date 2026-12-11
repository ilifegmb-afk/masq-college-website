import { getAlumni } from '@/services/alumniService'
import { useAsync } from './useAsync'

/** Loads the Alumni page: association text, office bearers, notable alumni and chapters. */
export function useAlumni() {
  return useAsync(getAlumni, { cacheKey: 'alumni' })
}
