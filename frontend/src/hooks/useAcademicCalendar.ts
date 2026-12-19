import { useCallback } from 'react'
import { getAcademicCalendar, getAcademicYears } from '@/services/academicsService'
import { useAsync } from './useAsync'

/** Loads the academic years that have a calendar, the latest first. */
export function useAcademicYears() {
  return useAsync(getAcademicYears, { cacheKey: 'academic-years' })
}

/** Loads one academic year's calendar, e.g. "2026-2027"; nothing while the year is not known yet. */
export function useAcademicCalendar(year: string | undefined) {
  const load = useCallback(() => (year ? getAcademicCalendar(year) : Promise.resolve(null)), [year])
  return useAsync(load, year ? { cacheKey: `academic-calendar:${year}` } : {})
}
