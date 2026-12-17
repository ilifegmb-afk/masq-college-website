import { useId, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { FiChevronDown, FiSearch, FiX } from 'react-icons/fi'
import { NoticeItem, Pagination, ScrollHint } from '@/components/ui'
import { usePrefersReducedMotion, useScrollHint } from '@/hooks'
import { cn, easeSmooth, inNoticeGroup, noticeMatches, pillSpring } from '@/lib'
import type { Notice } from '@/types/common'
import type { NoticeGroup } from '@/types/home'
import { announcementSortOrders, sortNotices } from './announcementFilters'
import type { AnnouncementSortOrder } from './announcementFilters'
import { AnnouncementModal } from './AnnouncementModal'

interface NoticeboardDirectoryProps {
  notices: Notice[]
  /** The group buttons, e.g. Student, Staff and Downloads; an "All" button comes first. */
  groups: NoticeGroup[]
  /** Text of the badge on new notices. */
  newLabel: string
}

/** Notices on one page: six rows of two on wide screens. */
const PAGE_SIZE = 12
/** The "All" button's value. */
const ALL = ''

/**
 * The Noticeboard tab of the Announcements page: every notice, newest first, under a bar with a search box and the
 * group buttons (All, Student, Staff, Downloads), the same groups as the home page's noticeboard. Under the bar: the
 * number shown and the sort order. The notices are rows in one panel, two to a row on wide screens, twelve to a page;
 * a row opens the notice in a popup with all its details (AnnouncementModal), where its document downloads.
 */
export function NoticeboardDirectory({ notices, groups, newLabel }: NoticeboardDirectoryProps) {
  const still = usePrefersReducedMotion()
  const pillId = useId()
  const [query, setQuery] = useState('')
  const [groupId, setGroupId] = useState(ALL)
  const [order, setOrder] = useState<AnnouncementSortOrder>('newest')
  const group = groups.find((item) => item.id === groupId)

  const term = query.trim().toLowerCase()
  const shown = sortNotices(
    notices.filter((notice) => (!group || inNoticeGroup(notice, group)) && (!term || noticeMatches(notice, term))),
    order,
  )

  // The page of notices on show. A new search, group or order goes back to the first page.
  const listKey = JSON.stringify([term, groupId, order])
  const [paging, setPaging] = useState({ key: '', page: 1 })
  const listTop = useRef<HTMLDivElement>(null)
  const groupRow = useRef<HTMLDivElement>(null)
  const groupHint = useScrollHint(groupRow)
  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE))
  const page = Math.min(paging.key === listKey ? paging.page : 1, pageCount)
  const onPage = shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const goToPage = (next: number) => {
    setPaging({ key: listKey, page: next })
    listTop.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
  }

  // The notice open in the popup. It stays here while the popup closes, so the closing animation has content.
  const [popup, setPopup] = useState<{ notice: Notice; open: boolean }>()

  const filtered = Boolean(term) || Boolean(group)
  const clearAll = () => {
    setQuery('')
    setGroupId(ALL)
  }

  if (notices.length === 0) {
    return (
      <div className="rounded-2xl bg-surface px-6 py-12 text-center">
        <p>There are no notices right now. Please check back soon.</p>
      </div>
    )
  }

  const buttons = [{ id: ALL, label: 'All' }, ...groups]

  return (
    <div>
      {/* The same bar as the Announcements tab's filters: a thin brand-gradient line along the top. */}
      <div role="search" aria-label="Filter notices" className="relative rounded-lg bg-white shadow-lg shadow-primary/5 ring-1 ring-line">
        <span aria-hidden className="absolute inset-x-0 top-0 h-1 rounded-t-lg bg-linear-to-r from-primary to-secondary" />

        <div className="flex flex-col gap-3 p-4 pt-5 md:flex-row md:items-center">
          <div className="relative min-w-0 md:flex-1">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setQuery('')
              }}
              placeholder="Search notices"
              aria-label="Search notices by title, topic or file name"
              className="peer h-10 w-full rounded-md border border-line bg-surface/60 pr-3 pl-10 text-base text-heading transition-colors placeholder:text-body/70 focus:border-primary focus:bg-white focus:outline-none sm:text-sm"
            />
            {/* After the input so it can follow the input's focus (peer-focus). */}
            <FiSearch
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-body transition-colors peer-focus:text-primary"
            />
          </div>

          {/* One row; on a narrow phone it swipes sideways rather than wrapping, with a swipe hint while buttons are
              hidden past the right edge. */}
          <div className="relative -mx-4 md:mx-0">
            <div
              ref={groupRow}
              role="group"
              aria-label="Notices for"
              style={groupHint.fade}
              className="isolate flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] md:px-0 [&::-webkit-scrollbar]:hidden"
            >
              {buttons.map((item) => {
                const chosen = item.id === groupId
                return (
                  <button
                    key={item.id || 'all'}
                    type="button"
                    aria-pressed={chosen}
                    onClick={() => setGroupId(item.id)}
                    className={cn(
                      'relative flex h-10 shrink-0 grow cursor-pointer items-center justify-center rounded-full px-4 text-sm font-medium transition-colors duration-300 md:grow-0',
                      chosen ? 'text-white' : 'bg-primary/8 text-primary hover:bg-primary/15',
                    )}
                  >
                    {chosen && (
                      <motion.span
                        layoutId={pillId}
                        transition={pillSpring}
                        aria-hidden
                        className="absolute inset-0 -z-10 rounded-full bg-linear-to-r from-primary to-secondary shadow-md shadow-primary/30"
                      />
                    )}
                    {item.label}
                  </button>
                )
              })}
            </div>
            <ScrollHint show={groupHint.more} />
          </div>
        </div>
      </div>

      {/* scroll-mt-28: a new page scrolls back to here, clear of the sticky menu bar. */}
      <div ref={listTop} className="mt-6 flex scroll-mt-28 flex-wrap items-center gap-3">
        <p aria-live="polite" className="text-sm">
          {filtered ? (
            <>
              Showing <span className="font-semibold text-heading">{shown.length}</span> of {notices.length} notices
            </>
          ) : (
            <>
              <span className="font-semibold text-heading">{notices.length}</span> notices
            </>
          )}
        </p>
        <div className="relative ml-auto">
          <select
            value={order}
            onChange={(event) => setOrder(event.target.value as AnnouncementSortOrder)}
            aria-label="Sort notices"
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

      {shown.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-surface px-6 py-12 text-center">
          <p>No notices match your search.</p>
          <button type="button" onClick={clearAll} className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
            <FiX aria-hidden />
            Clear filters
          </button>
        </div>
      ) : (
        <>
          {/* A new search, group, order or page fades the rows in. role=region: the rows' hover previews stay inside
              the list (see NoticeItem). */}
          <motion.div
            key={`${listKey}-${page}`}
            role="region"
            aria-label="Notices"
            initial={{ opacity: 0, transform: still ? 'none' : 'translateY(8px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)', transitionEnd: { transform: 'none' } }}
            transition={{ duration: 0.35, ease: easeSmooth }}
            className="mt-6 overflow-hidden rounded-2xl border border-line bg-white shadow-sm"
          >
            {/* -mb-px tucks the last rows' bottom lines under the panel's own border. */}
            <ul className="-mb-px grid lg:grid-cols-2">
              {onPage.map((notice) => (
                <li key={notice.id} className="min-w-0 border-line lg:odd:border-r">
                  <NoticeItem notice={notice} newLabel={newLabel} onOpen={() => setPopup({ notice, open: true })} />
                </li>
              ))}
            </ul>
          </motion.div>
          <Pagination page={page} pageCount={pageCount} onChange={goToPage} label="Notice pages" className="mt-10" />
        </>
      )}

      {popup && (
        <AnnouncementModal
          notice={popup.notice}
          open={popup.open}
          onClose={() => setPopup((current) => current && { ...current, open: false })}
          newLabel={newLabel}
        />
      )}
    </div>
  )
}
