import { academicYearOf, daysUntil } from '@/lib'
import type { EventItem } from '@/types/home'

/** What the Department filter calls events that no single department holds. */
export const COLLEGE_WIDE = 'College-wide'

/** How many academic years the Academic year list offers: this one and the ones before it. */
const ACADEMIC_YEARS_LISTED = 5

/** The current academic year and the four before it, newest first, e.g. 2026-27, 2025-26, ... 2022-23. */
export function recentAcademicYears(today = new Date()) {
  const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`
  const start = Number(academicYearOf(iso).slice(0, 4))
  return Array.from({ length: ACADEMIC_YEARS_LISTED }, (_, index) =>
    academicYearOf(`${start - index}-06-01`),
  )
}

export type SortOrder = 'upcoming' | 'newest' | 'oldest'

export const sortOrders: { value: SortOrder; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming first' },
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
]

export interface EventFilters {
  categories: string[]
  /** One academic year, e.g. "2026-27"; empty for all years. */
  year: string
  /** Departments, e.g. "Commerce" (or COLLEGE_WIDE); none chosen for all departments. */
  departments: string[]
  /** ISO dates of the date range; either may be empty. */
  from: string
  to: string
}

export const noFilters: EventFilters = { categories: [], year: '', departments: [], from: '', to: '' }

/** The filters, one per group of the panel, so each group's counts can leave out its own choice. */
export type FilterGroupKey = 'categories' | 'year' | 'departments' | 'date'

export const departmentOf = (event: EventItem) => event.department ?? COLLEGE_WIDE

/**
 * The Category filter's names for an event: its category and its tags (e.g. Seminar, Workshop, Conference, Science),
 * once each, ignoring case. The tags count because the admin may not set a category.
 */
export function categoriesOf(event: EventItem) {
  const names = new Map<string, string>()
  for (const name of [event.category, ...(event.tags ?? [])]) {
    const trimmed = name?.trim()
    if (trimmed && !names.has(trimmed.toLowerCase())) names.set(trimmed.toLowerCase(), trimmed)
  }
  return [...names.values()]
}

/** On or after From and on or before To (either may be left empty). */
const matchesDate = (event: EventItem, { from, to }: EventFilters) => (!from || event.date >= from) && (!to || event.date <= to)

/**
 * Whether an event passes the filters and the search. `skip` leaves one group out: a group's counts show how many
 * events each of its choices would give with the other groups as they are, as on a shop's filter panel.
 */
export function matches(event: EventItem, filters: EventFilters, term: string, skip?: FilterGroupKey) {
  const { categories, year, departments } = filters
  return (
    (skip === 'categories' || categories.length === 0 || categoriesOf(event).some((name) => categories.includes(name))) &&
    (skip === 'year' || !year || academicYearOf(event.date) === year) &&
    (skip === 'departments' || departments.length === 0 || departments.includes(departmentOf(event))) &&
    (skip === 'date' || matchesDate(event, filters)) &&
    (!term ||
      [event.title, event.description ?? '', event.location, event.category ?? '', event.department ?? '', ...(event.tags ?? [])].some(
        (text) => text.toLowerCase().includes(term),
      ))
  )
}

/**
 * How many items (events, announcements) have each value; an item with several values (e.g. its categories) counts
 * once for each.
 */
export function countBy<T>(items: T[], valuesOf: (item: T) => string | string[]) {
  const counts = new Map<string, number>()
  for (const item of items) {
    for (const value of [valuesOf(item)].flat()) counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return counts
}

/** The soonest event to come first, then the past ones from the most recent; or simply newest / oldest first. */
export function sortEvents(events: EventItem[], order: SortOrder) {
  const byDate = (a: EventItem, b: EventItem) => a.date.localeCompare(b.date)
  if (order === 'oldest') return [...events].sort(byDate)
  if (order === 'newest') return [...events].sort((a, b) => byDate(b, a))
  const upcoming = events.filter((event) => daysUntil(event.date) >= 0).sort(byDate)
  const past = events.filter((event) => daysUntil(event.date) < 0).sort((a, b) => byDate(b, a))
  return [...upcoming, ...past]
}

/** How many choices are made in the panel (the search box is not counted). */
export const activeCount = (filters: EventFilters) =>
  filters.categories.length + (filters.year ? 1 : 0) + filters.departments.length + (filters.from || filters.to ? 1 : 0)
