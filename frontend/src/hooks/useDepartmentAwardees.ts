import { useCallback } from 'react'
import { getDepartmentAwardees } from '@/services/academicsService'
import type { DepartmentDetail } from '@/types/academics'
import { useAsync } from './useAsync'

/** Loads a department's student awardees, the latest first. */
export function useDepartmentAwardees(department: DepartmentDetail) {
  const load = useCallback(() => getDepartmentAwardees(department), [department])
  return useAsync(load, { cacheKey: `department-awardees:${department.slug}` })
}
