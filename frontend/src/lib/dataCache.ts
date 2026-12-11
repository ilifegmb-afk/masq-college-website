/*
 * Content loaded from the backend, kept so that the next time it is needed it can be shown at once while a fresh copy
 * loads behind it (see useAsync). It is kept in memory for the rest of the visit, and with `persist` also in the
 * browser's storage for the next visit. Values must be plain JSON (no dates, functions or class instances).
 */

/** Storage keys of this build. Content stored by an older build is never read: its shape may have changed. */
const PREFIX = 'site-cache:'
const BUILD_PREFIX = `${PREFIX}${__BUILD_ID__}:`

interface Entry {
  /** The value as JSON, to tell whether a fresh copy differs from it. */
  json: string
  value: unknown
}

const memory = new Map<string, Entry>()
let oldBuildsCleared = false

/** The content last stored under `key`, or undefined. With `persist`, content from an earlier visit counts too. */
export function readCache<T>(key: string, persist = false): T | undefined {
  const entry = memory.get(key)
  if (entry) return entry.value as T
  if (!persist) return undefined

  try {
    const json = localStorage.getItem(BUILD_PREFIX + key)
    if (json === null) return undefined
    const value: unknown = JSON.parse(json)
    memory.set(key, { json, value })
    return value as T
  } catch {
    // Storage is off (private mode) or the stored copy is damaged: as if nothing was stored.
    return undefined
  }
}

/** Stores `value` under `key`. Returns false when it is the same as what was stored already. */
export function writeCache(key: string, value: unknown, persist = false): boolean {
  let json: string
  try {
    json = JSON.stringify(value)
  } catch {
    return true
  }
  if (memory.get(key)?.json === json) return false

  memory.set(key, { json, value })
  if (persist) {
    try {
      clearOldBuilds()
      localStorage.setItem(BUILD_PREFIX + key, json)
    } catch {
      // Storage is off or full: the next visit simply waits for the backend.
    }
  }
  return true
}

/** Removes what older builds stored, once per visit, so the browser's storage does not fill up over deploys. */
function clearOldBuilds() {
  if (oldBuildsCleared) return
  oldBuildsCleared = true
  const stale: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key?.startsWith(PREFIX) && !key.startsWith(BUILD_PREFIX)) stale.push(key)
  }
  stale.forEach((key) => localStorage.removeItem(key))
}
