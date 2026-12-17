import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FiChevronDown, FiX } from 'react-icons/fi'
import { BlurFade, Pagination } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { useAnnouncementSearch, useFormatters, usePrefersReducedMotion } from '@/hooks'
import { academicYearOf, easeSmooth } from '@/lib'
import type { Notice } from '@/types/common'
import type { FacetGroup, FacetOption } from '../events/EventFilterPanel'
import { COLLEGE_WIDE, activeCount, countBy, noFilters, recentAcademicYears } from '../events/eventFilters'
import type { EventFilters, FilterGroupKey } from '../events/eventFilters'
import { AnnouncementFilterBar } from './AnnouncementFilterBar'
import { AnnouncementCard } from './AnnouncementCard'
import { AnnouncementModal } from './AnnouncementModal'
import { announcementSortOrders, categoryOfNotice, departmentOfNotice, matchesNotice, sortNotices } from './announcementFilters'
import type { AnnouncementSortOrder } from './announcementFilters'

interface AnnouncementDirectoryProps {
  announcements: Notice[]
  /** Text of the badge on new announcements, in the popup. */
  newLabel: string
  /** The announcement the address names (/announcements/:id): scrolled to and shaded for a moment. */
  focusId?: string
}

/** How long an announcement opened by its address stays shaded. */
const HIGHLIGHT_MS = 3000
/** Cards on one page: three rows of four. */
const PAGE_SIZE = 12

/**
 * Every announcement, newest first, under a filter bar across the page with the Events page's filters (see
 * AnnouncementFilterBar): search, academic year, department, category and date, each choice with its number of
 * announcements. Under the bar: the number shown, the sort order, and the choices in force as chips that remove
 * themselves when clicked. The search text is matched by the backend once the typing pauses (useAnnouncementSearch);
 * the filters here, on its matches. Then the announcements as small cards, four to a row on wide screens, twelve to a
 * page. A click on a card opens a popup with all its details (AnnouncementModal).
 */
export function AnnouncementDirectory({ announcements, newLabel, focusId }: AnnouncementDirectoryProps) {
  const { date: formatDate } = useFormatters()
  const { navigation } = useSite()
  const still = usePrefersReducedMotion()
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<EventFilters>(noFilters)
  const [order, setOrder] = useState<AnnouncementSortOrder>('newest')
  const [highlightDone, setHighlightDone] = useState<string>()
  // The announcement in the popup. It stays here while the popup closes, so its closing animation has content.
  const [preview, setPreview] = useState<{ notice: Notice; open: boolean }>()
  const highlightId = focusId !== highlightDone ? focusId : undefined

  // An announcement named in the address: scroll to it once the page is in place (after the page's own scroll to the
  // top), and stop shading it after a moment.
  useEffect(() => {
    if (!focusId) return
    const frame = requestAnimationFrame(() =>
      document.getElementById(`announcement-${focusId}`)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }),
    )
    const timer = window.setTimeout(() => setHighlightDone(focusId), HIGHLIGHT_MS)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }
  }, [focusId, still])

  const term = query.trim().toLowerCase()
  // The announcements matching the search, from the backend; all of them without one. The filters are applied here.
  const { items: matching, searching } = useAnnouncementSearch(query, 'all', announcements)
  const shown = sortNotices(
    matching.filter((notice) => matchesNotice(notice, filters, '')),
    order,
  )

  // The page of cards on show. A new search, filter or order goes back to the first page, or to the page with the
  // announcement the address names.
  const listKey = JSON.stringify([term, filters, order, focusId])
  const [paging, setPaging] = useState({ key: '', page: 1 })
  const listTop = useRef<HTMLDivElement>(null)
  const focusIndex = focusId ? shown.findIndex((notice) => notice.id === focusId) : -1
  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE))
  const page = Math.min(paging.key === listKey ? paging.page : focusIndex >= 0 ? Math.floor(focusIndex / PAGE_SIZE) + 1 : 1, pageCount)
  const onPage = shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const goToPage = (next: number) => {
    setPaging({ key: listKey, page: next })
    listTop.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
  }

  // Each group's choices, counted against the other groups' choices.
  const others = (skip: FilterGroupKey) => matching.filter((notice) => matchesNotice(notice, filters, '', skip))
  const unique = (values: string[]) => [...new Set(values)]

  const categoryCounts = countBy(others('categories'), categoryOfNotice)
  const categories: FacetOption[] = unique(announcements.flatMap(categoryOfNotice))
    .sort((a, b) => a.localeCompare(b))
    .map((value) => ({ value, label: value, count: categoryCounts.get(value) ?? 0 }))

  // Always the current academic year and the four before it, with or without announcements.
  const yearCounts = countBy(others('year'), (notice) => academicYearOf(notice.date))
  const years: FacetOption[] = recentAcademicYears().map((value) => ({ value, label: value, count: yearCounts.get(value) ?? 0 }))

  // Every department, by stream as in the Academics menu; college-wide announcements first, and last any department
  // an announcement names that the menu does not list.
  const departmentCounts = countBy(others('departments'), departmentOfNotice)
  const toOption = (name: string): FacetOption => ({ value: name, label: name, count: departmentCounts.get(name) ?? 0 })
  const streamGroups = navigation.academicsPanel.departmentGroups.map((group) => ({
    id: group.id,
    label: group.label,
    options: group.items.map((item) => toOption(item.label)),
  }))
  const listed = new Set(streamGroups.flatMap((group) => group.options.map((option) => option.value)))
  const unlisted = unique(announcements.map(departmentOfNotice)).filter((name) => name !== COLLEGE_WIDE && !listed.has(name))
  const departments: FacetGroup[] = [
    { id: 'college-wide', options: [toOption(COLLEGE_WIDE)] },
    ...streamGroups,
    ...(unlisted.length > 0 ? [{ id: 'other', label: 'Other', options: unlisted.sort().map(toOption) }] : []),
  ]

  const filtered = activeCount(filters) > 0 || Boolean(term)
  const clearAll = () => {
    setFilters(noFilters)
    setQuery('')
  }

  // The choices in force, as chips under the bar.
  const dateLabel = [filters.from && `From ${formatDate(filters.from)}`, filters.to && `to ${formatDate(filters.to)}`]
    .filter(Boolean)
    .join(' ')
  const chips = [
    ...(term ? [{ key: 'search', label: `"${query.trim()}"`, onRemove: () => setQuery('') }] : []),
    ...(filters.year
      ? [{ key: 'year', label: `Academic year ${filters.year}`, onRemove: () => setFilters({ ...filters, year: '' }) }]
      : []),
    ...filters.departments.map((value) => ({
      key: `d-${value}`,
      label: value,
      onRemove: () => setFilters({ ...filters, departments: filters.departments.filter((item) => item !== value) }),
    })),
    ...filters.categories.map((value) => ({
      key: `c-${value}`,
      label: value,
      onRemove: () => setFilters({ ...filters, categories: filters.categories.filter((item) => item !== value) }),
    })),
    ...(dateLabel ? [{ key: 'date', label: dateLabel, onRemove: () => setFilters({ ...filters, from: '', to: '' }) }] : []),
  ]

  if (announcements.length === 0) {
    return (
      <div className="rounded-2xl bg-surface px-6 py-12 text-center">
        <p>There are no announcements right now. Please check back soon.</p>
      </div>
    )
  }

  return (
    <div>
      <AnnouncementFilterBar
        query={query}
        onQueryChange={setQuery}
        filters={filters}
        onChange={setFilters}
        categories={categories}
        years={years}
        departments={departments}
      />

      {/* scroll-mt-28: a new page scrolls back to here, clear of the sticky menu bar. */}
      <div ref={listTop} className="mt-6 flex scroll-mt-28 flex-wrap items-center gap-3">
        <p aria-live="polite" className="text-sm">
          {searching ? (
            'Searching...'
          ) : filtered ? (
            <>
              Showing <span className="font-semibold text-heading">{shown.length}</span> of {announcements.length} announcements
            </>
          ) : (
            <>
              <span className="font-semibold text-heading">{announcements.length}</span> announcements
            </>
          )}
        </p>
        <div className="relative ml-auto">
          <select
            value={order}
            onChange={(event) => setOrder(event.target.value as AnnouncementSortOrder)}
            aria-label="Sort announcements"
            className="h-10 cursor-pointer appearance-none rounded-full border border-line bg-white pr-10 pl-4 text-sm text-heading transition-colors focus:border-primary focus:outline-none"
          >
            {announcementSortOrders.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FiChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-body" />
        </div>
      </div>

      {/* The choices in force. */}
      {chips.length > 0 && (
        <ul aria-label="Active filters" className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <li key={chip.key}>
              <button
                type="button"
                onClick={chip.onRemove}
                aria-label={`Remove filter: ${chip.label}`}
                className="group inline-flex items-center gap-1.5 rounded-full bg-primary/8 py-1.5 pr-2 pl-3 text-xs font-medium text-primary ring-1 ring-primary/15 transition-colors hover:bg-primary hover:text-white"
              >
                {chip.label}
                <FiX aria-hidden className="text-sm opacity-70 group-hover:opacity-100" />
              </button>
            </li>
          ))}
          <li>
            <button type="button" onClick={clearAll} className="px-1 text-xs font-semibold text-body underline-offset-2 hover:text-primary hover:underline">
              Clear all
            </button>
          </li>
        </ul>
      )}

      {shown.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-surface px-6 py-12 text-center">
          <p>No announcements match your filters.</p>
          <button type="button" onClick={clearAll} className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
            <FiX aria-hidden />
            Clear filters
          </button>
        </div>
      ) : (
        <>
          {/* relative: popLayout takes leaving cards out of the list and places them against it. */}
          <ul className="relative mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {onPage.map((notice) => (
                <motion.li
                  key={notice.id}
                  layout="position"
                  className="h-full"
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.4, ease: easeSmooth }}
                >
                  <BlurFade offset={12} className="h-full">
                    <AnnouncementCard
                      notice={notice}
                      highlighted={notice.id === highlightId}
                      onOpen={() => setPreview({ notice, open: true })}
                    />
                  </BlurFade>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <Pagination page={page} pageCount={pageCount} onChange={goToPage} label="Announcement pages" className="mt-10" />
        </>
      )}

      {preview && (
        <AnnouncementModal
          notice={preview.notice}
          open={preview.open}
          onClose={() => setPreview((current) => current && { ...current, open: false })}
          newLabel={newLabel}
        />
      )}
    </div>
  )
}
