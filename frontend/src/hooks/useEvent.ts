import { useCallback } from 'react'
import { getEvent } from '@/services/homeService'
import { useAsync } from './useAsync'

/** Loads one event (with its photos) by id; null when there is no such event. */
export function useEvent(id: string) {
  const load = useCallback(() => getEvent(id), [id])
  return useAsync(load, { cacheKey: `event:${id}` })
}
