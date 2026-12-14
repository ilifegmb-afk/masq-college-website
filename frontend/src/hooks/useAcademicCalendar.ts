import { getAcademicCalendar } from '@/services/academicsService'
import { useAsync } from './useAsync'

/** Loads the academic calendar of the current year. */
export function useAcademicCalendar() {
  return useAsync(getAcademicCalendar, { cacheKey: 'academic-calendar' })
}
