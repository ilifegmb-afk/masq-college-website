import { useEffect } from 'react'
import { useLocation } from 'react-router'

/** Longest wait (ms) for a #section that is not on the page yet. */
const SECTION_WAIT_MS = 5000

/** Navigation state that asks to stay at the current scroll position (e.g. switching tabs in a page). */
export interface ScrollState {
  keepScroll?: boolean
}

/**
 * On every page change: scroll to the "#section" in the address if there is one, otherwise to the top.
 * Links that only switch a tab inside the same page pass `state={{ keepScroll: true }}`.
 */
export function ScrollManager() {
  const { pathname, hash, state } = useLocation()
  const keepScroll = (state as ScrollState | null)?.keepScroll === true

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      const target = document.getElementById(id)
      if (target) {
        target.scrollIntoView()
        return
      }
      // The section may still be downloading (the home page's lower sections come in a file of their own, see
      // RenderWhenNear): scroll to it once it appears, if that is within a few seconds.
      const observer = new MutationObserver(() => {
        const element = document.getElementById(id)
        if (!element) return
        observer.disconnect()
        element.scrollIntoView()
      })
      observer.observe(document.body, { childList: true, subtree: true })
      const giveUp = window.setTimeout(() => observer.disconnect(), SECTION_WAIT_MS)
      return () => {
        observer.disconnect()
        window.clearTimeout(giveUp)
      }
    }
    if (!keepScroll) window.scrollTo(0, 0)
  }, [pathname, hash, keepScroll])

  return null
}
