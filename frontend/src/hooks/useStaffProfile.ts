import { useCallback } from 'react'
import { getStaffProfile } from '@/services/staffService'
import { useAsync } from './useAsync'

/** Loads one member of staff (a teacher, library staff or the placement team), with where they work, by id. */
export function useStaffProfile(id: string) {
  const load = useCallback(() => getStaffProfile(id), [id])
  return useAsync(load, { cacheKey: `staff:${id}` })
}
