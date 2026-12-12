import { useId, useState } from 'react'
import { motion } from 'motion/react'
import { FiClipboard, FiSearch } from 'react-icons/fi'
import { ArrowLink, AutoScrollArea, BlurFade, NoticeItem, Section } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { useFormatters } from '@/hooks'
import { cn, pillSpring } from '@/lib'
// Straight from its file, so the home page does not also load the Announcements page's list.
import { AnnouncementModal } from '../announcements/AnnouncementModal'
import type { Notice, NoticeCategory, NoticesContent, VisionContent } from '@/types/home'
import { VisionPanel } from './VisionPanel'

interface NoticesSectionProps {
  content: NoticesContent
  vision: VisionContent
}

/**
 * Vision & mission beside the noticeboard (announcements plus the notice categories). As wide as the header, so the
 * Vision & Mission panel lines up with the college logo above.
 */
export function NoticesSection({ content, vision }: NoticesSectionProps) {
  return (
    <Section id="notices" tone="muted" wide>
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-8 xl:grid-cols-[2fr_3fr]">
        <BlurFade className="h-full">
          <VisionPanel content={vision} />
        </BlurFade>

        <BlurFade delay={0.1} className="h-full">
          <Noticeboard content={content} />
        </BlurFade>
      </div>
    </Section>
  )
}

/** The id of the tab, shown only while searching, that lists the matches from every category. */
const ALL_ID = 'all-matches'

/** Whether a notice's title, description or file names contain the search text (ignoring case). */
function matches(notice: Notice, query: string) {
  const files = notice.attachments?.map((file) => file.name).join(' ') ?? ''
  return `${notice.title} ${notice.description ?? ''} ${files}`.toLowerCase().includes(query)
}

/**
 * A card with a coloured header (title, a small search box, category tabs), a list that scrolls by itself, and
 * a footer with today's date and schedule and a "see more" link. While searching, an "All" tab comes first and lists the matches from every category, newest
 * first; the other tabs narrow the matches to one category, and their counts show where the matches are.
 */
function Noticeboard({ content }: { content: NoticesContent }) {
  const { newLabel, emptyLabel, searchLabel, noMatchLabel, allLabel, seeMoreLabel, today, announcements, noticeboard } = content
  const { title } = noticeboard
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  // The tab chosen among the search results; every new search starts on "All".
  const [resultTabId, setResultTabId] = useState(ALL_ID)
  const changeSearch = (value: string) => {
    setSearch(value)
    if (!value.trim()) setResultTabId(ALL_ID)
  }

  // Announcements are the first tab, ahead of the notice categories.
  const categories: NoticeCategory[] = [
    { id: 'announcements', label: announcements.title, items: announcements.items },
    ...noticeboard.categories,
  ].map((category) => (query ? { ...category, items: category.items.filter((notice) => matches(notice, query)) } : category))
  if (query) {
    // A notice filed under two categories is listed once.
    const found = new Map(categories.flatMap((category) => category.items).map((notice) => [notice.id, notice]))
    const items = [...found.values()].sort((a, b) => b.date.localeCompare(a.date))
    categories.unshift({ id: ALL_ID, label: allLabel, items })
  }

  const baseId = useId()
  const [activeId, setActiveId] = useState('announcements')
  const shownId = query ? resultTabId : activeId
  const active = categories.find((category) => category.id === shownId) ?? categories[0]
  const more = active.id === 'announcements' ? announcements.action : noticeboard.action

  // A click on an announcement (in its tab, or among the search results) opens it in a popup with all its details.
  // It stays here while the popup closes, so the closing animation has content.
  const [popup, setPopup] = useState<{ notice: Notice; open: boolean }>()
  const announcementIds = new Set(announcements.items.map((notice) => notice.id))
  const openerOf = (notice: Notice) => (announcementIds.has(notice.id) ? () => setPopup({ notice, open: true }) : undefined)

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      {/* The same blue-to-purple gradient as the Login button. */}
      <div className="bg-linear-to-r from-primary to-secondary px-6 py-5 text-white">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex shrink-0 items-center gap-3 text-xl text-white">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15">
              <FiClipboard aria-hidden />
            </span>
            {title}
          </h2>

          {/* Small search box: translucent on the gradient, white while typing in it. Escape clears it.
              It takes the room left beside the title, up to 12rem, so it never widens the card on phones. */}
          <div className="relative min-w-0 max-w-48 flex-1">
            <input
              type="search"
              value={search}
              onChange={(event) => changeSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') changeSearch('')
              }}
              placeholder={searchLabel}
              aria-label={searchLabel}
              className="peer h-9 w-full rounded-full border border-white/25 bg-white/15 pl-8 pr-2 text-xs text-white placeholder:text-white/75 sm:pr-3 sm:text-sm transition-colors focus:border-white focus:bg-white focus:text-heading focus:placeholder:text-body/60 focus:outline-none"
            />
            {/* After the input so it can follow the input's focus (peer-focus); it turns to the brand colour. */}
            <FiSearch
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-white/80 transition-colors peer-focus:text-primary"
            />
          </div>
        </div>

        {/* isolate: the white pill (layer 1) and the labels (layer 2) stack only within this row. */}
        <div role="tablist" aria-label={title} className={cn('isolate mt-4 flex flex-wrap', query ? 'gap-1.5' : 'gap-2')}>
          {categories.map((category) => {
            const selected = category.id === active.id
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                id={`${baseId}-${category.id}-tab`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                onClick={() => (query ? setResultTabId : setActiveId)(category.id)}
                className={cn(
                  'relative flex items-center gap-2 rounded-full py-1.5 text-sm font-medium transition-colors duration-300',
                  selected ? 'text-primary' : 'bg-white/15 text-white hover:bg-white/25',
                  // The extra "All" tab shown while searching has to fit on the same row.
                  query ? 'px-2.5' : 'px-4',
                )}
              >
                {/* The white pill slides to the chosen tab (one shared element, see layoutId), under every label. */}
                {selected && (
                  <motion.span
                    layoutId={`${baseId}-pill`}
                    transition={pillSpring}
                    aria-hidden
                    className="absolute inset-0 z-1 rounded-full bg-white"
                  />
                )}
                <span className="relative z-2">{category.label}</span>
                <span
                  className={cn(
                    'relative z-2 rounded-full px-1.5 py-0.5 text-[0.65rem] font-semibold leading-none',
                    selected ? 'bg-primary/10' : 'bg-white/20',
                  )}
                >
                  {category.items.length}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-${active.id}-tab`}>
        {/* The key restarts the list at the top, and fades it in, whenever the tab changes. */}
        <motion.div key={active.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <NoticeList
            label={`${title}: ${active.label}`}
            items={active.items}
            newLabel={newLabel}
            emptyLabel={query ? noMatchLabel : emptyLabel}
            openerOf={openerOf}
          />
        </motion.div>
      </div>

      {popup && (
        <AnnouncementModal
          notice={popup.notice}
          open={popup.open}
          onClose={() => setPopup((current) => current && { ...current, open: false })}
          newLabel={newLabel}
        />
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line px-6 py-3">
        <TodaySchedule {...today} />
        {/* Goes to the full list the open tab belongs to. */}
        {more && (
          <ArrowLink href={more.href} className="ml-auto">
            {seeMoreLabel}
          </ArrowLink>
        )}
      </div>
    </div>
  )
}

/** Today as a small calendar page, with the weekday and what the college calendar has on (e.g. an exam or a CIA test). */
function TodaySchedule({ dayOrder, emptyLabel, schedules }: NoticesContent['today']) {
  const { institute } = useSite()
  const { date, dateParts } = useFormatters()
  // The visitor's own date as yyyy-mm-dd, which compares correctly as text with the schedule dates.
  const now = new Date()
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-')
  const { day, month } = dateParts(today)
  const onToday = schedules.filter((item) => item.startDate <= today && today <= item.endDate)
  const order = dayOrderOf(now, dayOrder.startDate, dayOrder.cycle)

  return (
    <div className="flex min-w-0 items-center gap-3">
      <time
        dateTime={today}
        className="w-12 shrink-0 overflow-hidden rounded-lg border border-line bg-white text-center shadow-sm"
      >
        <span className="sr-only">{date(today)}</span>
        <span aria-hidden className="block bg-linear-to-r from-primary to-secondary py-1 text-[0.6rem] leading-none font-bold tracking-widest text-white uppercase">
          {month}
        </span>
        <span aria-hidden className="block py-1.5 text-lg leading-none font-extrabold text-heading">
          {day}
        </span>
      </time>

      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold tracking-wide text-primary uppercase">
            {now.toLocaleDateString(institute.locale, { weekday: 'long' })}
          </span>
          {order && (
            <span className="rounded-full border border-body/25 px-2.5 py-0.5 font-semibold text-heading">
              {ordinal(order)} {dayOrder.label}
            </span>
          )}
        </p>
        <ul className="mt-1 flex flex-wrap items-center gap-1.5">
          {onToday.length > 0 ? (
            onToday.map((item) => (
              <li key={item.id} className="flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                <span aria-hidden className="size-1.5 rounded-full bg-primary motion-safe:animate-pulse" />
                {item.title}
              </li>
            ))
          ) : (
            <li className="text-xs text-body">{emptyLabel}</li>
          )}
        </ul>
      </div>
    </div>
  )
}

/** 1 -> "1st", 2 -> "2nd", 3 -> "3rd", 4 -> "4th". */
function ordinal(value: number) {
  const suffixes: Record<string, string> = { one: 'st', two: 'nd', few: 'rd' }
  const suffix = suffixes[new Intl.PluralRules('en', { type: 'ordinal' }).select(value)] ?? 'th'
  return `${value}${suffix}`
}

/** The day order of a date: working days (Monday to Saturday) counted from the first day, in rounds of `cycle`. Nothing on a Sunday or before the first day. */
function dayOrderOf(day: Date, startDate: string, cycle: number) {
  const [year, month, date] = startDate.split('-').map(Number)
  const first = new Date(year, month - 1, date)
  const last = new Date(day.getFullYear(), day.getMonth(), day.getDate())
  if (last < first || last.getDay() === 0) return null
  let count = 0
  for (const step = new Date(first); step <= last; step.setDate(step.getDate() + 1)) {
    if (step.getDay() !== 0) count++
  }
  return ((count - 1) % cycle) + 1
}

interface NoticeListProps {
  label: string
  items: Notice[]
  newLabel: string
  emptyLabel: string
  /** What a click on a notice does instead of opening its document or page, if anything (see NoticeItem's onOpen). */
  openerOf: (notice: Notice) => (() => void) | undefined
}

function NoticeList({ label, items, newLabel, emptyLabel, openerOf }: NoticeListProps) {
  if (items.length === 0) {
    return <p className="flex h-96 items-center justify-center px-6 text-sm">{emptyLabel}</p>
  }

  return (
    <AutoScrollArea label={label} className="h-96">
      <ul>
        {items.map((notice) => (
          <li key={notice.id}>
            <NoticeItem notice={notice} newLabel={newLabel} onOpen={openerOf(notice)} />
          </li>
        ))}
      </ul>
    </AutoScrollArea>
  )
}
