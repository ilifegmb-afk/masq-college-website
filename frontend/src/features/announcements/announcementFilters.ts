import { academicYearOf } from '@/lib'
import type { Notice } from '@/types/common'
import { COLLEGE_WIDE } from '../events/eventFilters'
import type { EventFilters, FilterGroupKey } from '../events/eventFilters'

// The Announcements page has the same filters as the Events page (category, academic year, department, date), so it
// shares their state: EventFilters, noFilters, activeCount, recentAcademicYears and countBy in ../events/eventFilters.

export type AnnouncementSortOrder = 'newest' | 'oldest'

export const announcementSortOrders: { value: AnnouncementSortOrder; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
]

export const departmentOfNotice = (notice: Notice) => notice.department ?? COLLEGE_WIDE

/** The Category filter's name for an announcement: its tag; nothing for an announcement without one. */
export const categoryOfNotice = (notice: Notice) => (notice.tag?.trim() ? [notice.tag.trim()] : [])

/**
 * Whether an announcement passes the filters and the search (title, description, tag, department and file names).
 * `skip` leaves one group out, so each group's counts show what its choices would give with the other groups as they are.
 */
export function matchesNotice(notice: Notice, filters: EventFilters, term: string, skip?: FilterGroupKey) {
  const { categories, year, departments, from, to } = filters
  return (
    (skip === 'categories' || categories.length === 0 || categoryOfNotice(notice).some((name) => categories.includes(name))) &&
    (skip === 'year' || !year || academicYearOf(notice.date) === year) &&
    (skip === 'departments' || departments.length === 0 || departments.includes(departmentOfNotice(notice))) &&
    (skip === 'date' || ((!from || notice.date >= from) && (!to || notice.date <= to))) &&
    (!term ||
      [notice.title, notice.description ?? '', notice.tag ?? '', notice.department ?? '', ...(notice.attachments ?? []).map((file) => file.name)].some(
        (text) => text.toLowerCase().includes(term),
      ))
  )
}

/** An announcement's link to another page (e.g. a news story). Its own page is this one (/announcements/:id), so that does not count. */
export const linkOfNotice = (notice: Notice) =>
  notice.href && !notice.href.startsWith('/announcements') ? notice.href : undefined

/** Whether a link leaves the site, and so opens in a new tab. */
export const isExternalLink = (href: string) => /^https?:/.test(href)

export function sortNotices(notices: Notice[], order: AnnouncementSortOrder) {
  const newestFirst = [...notices].sort((a, b) => b.date.localeCompare(a.date))
  return order === 'newest' ? newestFirst : newestFirst.reverse()
}
