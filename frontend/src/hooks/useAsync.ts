import { startTransition, useEffect, useState } from 'react'
import { readCache, writeCache } from '@/lib'

export interface AsyncState<T> {
  data: T | null
  error: Error | null
  loading: boolean
}

export interface AsyncOptions {
  /**
   * Remember the result under this key, so the next time it is needed (e.g. going back to a page) it shows at once
   * while a fresh copy loads behind it. The key must name everything the loader depends on, e.g. `department:${slug}`.
   */
  cacheKey?: string
  /** Also remember it in the browser for the next visit. For content every page needs (the site content). */
  persist?: boolean
}

interface Settled<T> {
  /** The loader this result came from, so a stale result is never shown for a new loader. */
  source: () => Promise<T>
  data: T | null
  error: Error | null
}

/**
 * Runs `load` and tracks its result. Pass a stable function (module-level, or wrapped in
 * useCallback); when it changes, the hook reports loading again and runs the new one.
 *
 * With a `cacheKey`, a remembered copy is returned straight away (not loading) and replaced only if the fresh result
 * differs from it. If the fresh load fails, the remembered copy stays and no error is reported.
 */
export function useAsync<T>(load: () => Promise<T>, { cacheKey, persist = false }: AsyncOptions = {}): AsyncState<T> {
  const [settled, setSettled] = useState<Settled<T> | null>(null)
  const cached = cacheKey === undefined ? undefined : readCache<T>(cacheKey, persist)

  useEffect(() => {
    let cancelled = false

    load()
      .then((data) => {
        if (cancelled) return
        // The same as the remembered copy already on screen: nothing to redraw.
        const changed = cacheKey === undefined || writeCache(cacheKey, data, persist)
        // As a transition, React builds the new content in short slices, letting the browser answer taps in between,
        // instead of in one long block (on a first visit that is the whole page, under the loading screen).
        if (changed) startTransition(() => setSettled({ source: load, data, error: null }))
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setSettled({ source: load, data: null, error: err instanceof Error ? err : new Error(String(err)) })
        }
      })

    return () => {
      cancelled = true
    }
  }, [load, cacheKey, persist])

  const current = settled?.source === load ? settled : null
  // A fresh result wins (even a fresh null, e.g. "no such event"); otherwise the remembered copy, if any.
  const data = current && !current.error ? current.data : (cached ?? null)
  return {
    data,
    error: data === null ? (current?.error ?? null) : null,
    loading: !current && cached === undefined,
  }
}
