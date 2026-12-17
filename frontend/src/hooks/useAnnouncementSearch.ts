import { useEffect, useState } from 'react'
import { noticeMatches } from '@/lib'
import { searchAnnouncements } from '@/services/noticeService'
import type { AnnouncementScope } from '@/services/noticeService'
import type { Notice } from '@/types/common'
import { useDebouncedValue } from './useDebouncedValue'

/** How long the typing must pause before the backend is asked. */
const SEARCH_DELAY_MS = 350

interface Found {
  text: string
  /** The matches; null when the backend could not be asked. */
  items: Notice[] | null
}

/**
 * The announcements matching a search box's text, from the backend, asked once the typing pauses rather than at every
 * key. Without text: `loaded`, the list already on show. While the backend is being asked, the last answer stays on
 * show (`loaded` before the first one); if it cannot be reached, `loaded` is searched here instead.
 */
export function useAnnouncementSearch(query: string, scope: AnnouncementScope, loaded: Notice[]) {
  const typed = query.trim()
  const text = useDebouncedValue(typed, SEARCH_DELAY_MS)
  const [found, setFound] = useState<Found>()

  useEffect(() => {
    if (!text) return
    // An answer that comes after the text has changed again is dropped.
    let cancelled = false
    searchAnnouncements(text, scope)
      .then((items) => {
        if (!cancelled) setFound({ text, items })
      })
      .catch((error: unknown) => {
        console.error('Could not search the announcements', error)
        if (!cancelled) setFound({ text, items: null })
      })
    return () => {
      cancelled = true
    }
  }, [text, scope])

  if (!typed) return { items: loaded, searching: false }

  const items = !found ? loaded : (found.items ?? loaded.filter((notice) => noticeMatches(notice, found.text.toLowerCase())))
  /** Still waiting: for the typing to pause, or for the backend's answer. */
  const searching = typed !== text || found?.text !== text
  return { items, searching }
}
