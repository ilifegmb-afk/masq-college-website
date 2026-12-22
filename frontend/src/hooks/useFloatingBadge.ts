import { useState } from 'react'
import { useLocation } from 'react-router'

/** What last opened or closed the badge: the page load, a move to another page, or the visitor's own click. */
type MovedBy = 'load' | 'page' | 'visitor'

function wasClosed(key: string, value: string) {
  try {
    return sessionStorage.getItem(key) === value
  } catch {
    return false
  }
}

function rememberClosed(key: string, value: string, closed: boolean) {
  try {
    if (closed) sessionStorage.setItem(key, value)
    else sessionStorage.removeItem(key)
  } catch {
    // Storage can be blocked (private mode); the badge is then simply open again on the next visit to the home page.
  }
}

/**
 * Whether a floating corner badge (the admissions owl, the "Live now" card) is open or closed. It is open on the home
 * page and closed on every other page, where the visitor can still open it for the page they are on. Closing it on
 * the home page is remembered there for the rest of the visit (this browser tab), under `key`, for as long as
 * `value` stays the same (e.g. until something else goes live).
 */
export function useFloatingBadge(key: string, value = '1') {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const [closed, setClosed] = useState(() => !isHome || wasClosed(key, value))
  const [movedBy, setMovedBy] = useState<MovedBy>('load')

  // Each new page starts from its default. (React's way to reset state when something changes: during render.)
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    const next = !isHome || wasClosed(key, value)
    if (next !== closed) {
      setClosed(next)
      setMovedBy('page')
    }
  }

  const toggle = (next: boolean) => {
    setClosed(next)
    setMovedBy('visitor')
    if (isHome) rememberClosed(key, value, next)
  }

  return { closed, movedBy, setMovedBy, toggle }
}
