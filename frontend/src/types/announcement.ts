import type { LinkItem } from './common'

/** One announcement in the popup, e.g. "Admissions open". */
export interface Announcement {
  id: string
  /** A short label on the card, e.g. "Admissions" or "Event". */
  tag?: string
  title: string
  message: string
  imageUrl?: string
  /** Optional button, e.g. "Apply Online". Links to other websites, and links marked newTab, open in a new tab. */
  action?: LinkItem
}

/** The popup shown when someone opens the website: the latest announcements as a slider of cards. */
export interface AnnouncementPopupContent {
  /** Turn the popup off without deleting its announcements. */
  enabled: boolean
  /** The announcements, newest first. Each can be closed on its own, or all at once. */
  items: Announcement[]
  /** The popup appears this many seconds after the page appears (once the loading screen has gone). */
  delaySeconds: number
  /** How long each card stays in front before the slider moves on to the next (paused while the pointer is on it). */
  slideSeconds: number
}
