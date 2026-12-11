import { getAdmissionLanding } from '@/services/admissionsService'
import { useAsync } from './useAsync'

/** Loads the Admission page (/admission): its campus photos, facilities, steps, dates and every course. */
export function useAdmissionLanding() {
  return useAsync(getAdmissionLanding, { cacheKey: 'admission-landing' })
}
