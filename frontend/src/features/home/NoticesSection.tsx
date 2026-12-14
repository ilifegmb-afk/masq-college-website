import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { FiBell, FiChevronDown, FiClipboard, FiSearch } from 'react-icons/fi'
import { ArrowLink, AutoScrollArea, BlurFade, NoticeItem, Section } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { useFormatters, useMediaQuery } from '@/hooks'
import { cn, easeSmooth, pillSpring } from '@/lib'
// Straight from its file, so the home page does not also load the Announcements page's list.
import { AnnouncementModal } from '../announcements/AnnouncementModal'
import type { Notice, NoticeGroup, NoticesContent, VisionContent } from '@/types/home'
import { VisionPanel } from './VisionPanel'

interface NoticesSectionProps {
  content: NoticesContent
  vision: VisionContent
}

/**
 * Vision & mission beside the noticeboard (the Noticeboard and the Announcements, one half of its header each). As
 * wide as the header, so the Vision & Mission panel lines up with the college logo above.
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

/** Whether a notice's title, description or file names contain the search text (ignoring case). */
function matches(notice: Notice, query: string) {
  const files = notice.attachments?.map((file) => file.name).join(' ') ?? ''
  return `${notice.title} ${notice.description ?? ''} ${files}`.toLowerCase().includes(query)
}

/** The two halves of the noticeboard's header. */
type Half = 'noticeboard' | 'announcements'

/**
 * A card whose coloured header is split in two: the Noticeboard (every notice, newest first, with a search box under
 * its title) and the Announcements (one button per group under its title, e.g. Student, Staff and Downloads). The
 * list below shows the open half's notices and scrolls by itself; the footer has today's date and schedule and the
 * open half's "view all" link.
 *
 * The open half is a white sheet rising out of the coloured header into the white list, like the tab of a file
 * folder: its bottom corners curve outwards into the list and a short brand-coloured bar marks its top. A click or
 * focus anywhere in the other half (its title, search box or buttons) slides the sheet across to it (one shared
 * element, see layoutId), and the list slides in from that side.
 *
 * On phones the halves hold only their titles, like two tabs, and the open half's controls sit in a row under them
 * (a full-width search box, or the group buttons in one row that swipes sideways). On phones and touch screens the
 * list does not scroll by itself in a box of its own: a looping box catches every swipe on it, so the page itself
 * would not scroll. It shows a few notices instead, with a "Show more" button under them.
 */
function Noticeboard({ content }: { content: NoticesContent }) {
  const { newLabel, emptyLabel, searchLabel, noMatchLabel, seeMoreLabel, showMoreLabel, today, announcements, noticeboard } =
    content
  const baseId = useId()
  const panelId = `${baseId}-panel`
  const [open, setOpen] = useState<Half>('noticeboard')
  const onBoard = open === 'noticeboard'
  const narrow = !useMediaQuery('(min-width: 640px)')
  const touch = useMediaQuery('(pointer: coarse)')
  const paged = narrow || touch

  // The noticeboard: newest first, narrowed by the search.
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const notices = [...noticeboard.items]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((notice) => !query || matches(notice, query))

  // The announcements of the chosen group (Student, Staff, Downloads...). Those that name no group are for everyone:
  // they are listed under every group, except one marked `namedOnly` (Downloads lists only what is filed under it).
  const { groups } = announcements
  const [groupId, setGroupId] = useState(groups[0]?.id)
  const group = groups.find((item) => item.id === groupId)
  const inGroup = ({ id, namedOnly }: NoticeGroup) =>
    announcements.items.filter((notice) => (notice.groups ? notice.groups.includes(id) : !namedOnly))

  const items = onBoard ? notices : group ? inGroup(group) : announcements.items
  const listLabel = onBoard ? noticeboard.title : [announcements.title, group?.label].filter(Boolean).join(': ')
  const more = onBoard ? noticeboard.action : announcements.action

  // A click on an announcement opens it in a popup with all its details (a notice opens its document instead).
  // It stays here while the popup closes, so the closing animation has content.
  const [popup, setPopup] = useState<{ notice: Notice; open: boolean }>()

  const searchBox = <SearchBox value={search} onChange={setSearch} label={searchLabel} onSheet={onBoard} large={narrow} />
  const groupButtons = (
    <GroupButtons
      groups={groups}
      chosenId={group?.id}
      onChoose={setGroupId}
      count={(item) => inGroup(item).length}
      label={announcements.title}
      panelId={panelId}
      pillId={`${baseId}-pill`}
      onSheet={!onBoard}
      row={narrow}
    />
  )

  return (
    // @container: the header sizes itself by the card's own width (the @md: and @xl: classes), not the screen's. The card
    // is narrow both on phones and on laptops, where it shares the row with Vision & Mission.
    <div className="@container flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      <h2 className="sr-only">{`${noticeboard.title} & ${announcements.title}`}</h2>

      {/* The same blue-to-purple gradient as the Login button. isolate: the white sheet (layer 1) and the halves'
          contents (layer 2) stack only within the header, so the sliding sheet passes under the other half's text. */}
      <div className="isolate grid grid-cols-2 gap-2 bg-linear-to-r from-primary to-secondary px-3 pt-3 @md:gap-3">
        <HeaderHalf
          open={onBoard}
          onOpen={() => setOpen('noticeboard')}
          icon={<FiClipboard />}
          title={noticeboard.title}
          count={notices.length}
          panelId={panelId}
          sheetId={`${baseId}-sheet`}
          compact={narrow}
        >
          {searchBox}
        </HeaderHalf>

        <HeaderHalf
          open={!onBoard}
          onOpen={() => setOpen('announcements')}
          icon={<FiBell />}
          title={announcements.title}
          count={announcements.items.length}
          panelId={panelId}
          sheetId={`${baseId}-sheet`}
          compact={narrow}
        >
          {groupButtons}
        </HeaderHalf>
      </div>

      {/* Phones: the open half's controls, under the tabs. They fade in when the other half is opened. */}
      {narrow && (
        <motion.div
          key={open}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, ease: easeSmooth }}
          className="border-b border-line px-4 pt-2 pb-3"
        >
          {onBoard ? searchBox : groupButtons}
        </motion.div>
      )}

      <div id={panelId}>
        {/* The key restarts the list at the top, sliding in from the open half's side, whenever the half or the
            group changes (not while typing a search). The transform is dropped once it is in place. */}
        <motion.div
          key={onBoard ? 'noticeboard' : `announcements-${group?.id}`}
          initial={{ opacity: 0, transform: `translateX(${onBoard ? -24 : 24}px)` }}
          animate={{ opacity: 1, transform: 'translateX(0px)', transitionEnd: { transform: 'none' } }}
          transition={{ duration: 0.35, ease: easeSmooth }}
        >
          <NoticeList
            label={listLabel}
            items={items}
            newLabel={newLabel}
            emptyLabel={onBoard && query ? noMatchLabel : emptyLabel}
            onOpen={onBoard ? undefined : (notice) => setPopup({ notice, open: true })}
            paged={paged}
            showMoreLabel={showMoreLabel}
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

      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line px-4 py-3 sm:px-6">
        <TodaySchedule {...today} />
        {/* Goes to the full list of the open half. */}
        {more && (
          <ArrowLink href={more.href} className="ml-auto">
            {seeMoreLabel}
          </ArrowLink>
        )}
      </div>
    </div>
  )
}

interface HeaderHalfProps {
  /** Whether this half is the open one (on the white sheet). */
  open: boolean
  onOpen: () => void
  icon: ReactNode
  title: string
  /** How many notices it has, shown beside the title. */
  count: number
  /** The list it controls. */
  panelId: string
  /** The layoutId of the white sheet, the same in both halves so it slides from one to the other. */
  sheetId: string
  /** The controls under the title: the search box, or the group buttons. */
  children: ReactNode
  /** Phones: just the title, centred like a tab; the controls are shown under the header instead. */
  compact?: boolean
}

/**
 * One half of the noticeboard's header: an icon, the title and a count, with its controls underneath. On the white
 * sheet while open; on the coloured header, with a faint glass panel on hover, while closed.
 */
function HeaderHalf({ open, onOpen, icon, title, count, panelId, sheetId, children, compact }: HeaderHalfProps) {
  return (
    // A click or focus anywhere in the half (its title, search box or buttons) opens it.
    <div
      onClick={onOpen}
      onFocus={onOpen}
      className={cn(
        'group/half relative min-w-0 rounded-t-2xl px-2 pt-3 @md:px-4',
        compact ? 'pb-3' : 'pb-4',
        !open && 'cursor-pointer',
      )}
    >
      {open ? (
        <motion.span layoutId={sheetId} transition={pillSpring} aria-hidden className="absolute inset-0 z-1 rounded-t-2xl bg-white">
          {/* The brand-coloured bar on the sheet's top edge. */}
          <span className="absolute inset-x-6 top-0 h-1 rounded-b-full bg-linear-to-r from-primary to-secondary" />
          {/* The bottom corners curving outwards into the list: white squares with a quarter circle cut from the top
              outer corner. They reach into the header's side padding (px-3) and the gap between the halves. */}
          <span className="absolute bottom-0 -left-3 size-3 bg-[radial-gradient(circle_at_0_0,transparent_0.75rem,white_0.75rem)]" />
          <span className="absolute -right-3 bottom-0 size-3 bg-[radial-gradient(circle_at_100%_0,transparent_0.75rem,white_0.75rem)]" />
        </motion.span>
      ) : (
        <span aria-hidden className="absolute inset-0 rounded-t-2xl transition-colors duration-300 group-hover/half:bg-white/10" />
      )}

      <div className="relative z-2">
        <button
          type="button"
          aria-pressed={open}
          aria-controls={panelId}
          className={cn(
            'flex max-w-full cursor-pointer items-center gap-2.5 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
            compact && 'w-full justify-center',
          )}
        >
          <span
            aria-hidden
            className={cn(
              'hidden size-9 shrink-0 items-center justify-center rounded-full text-base transition-colors duration-300 @xl:flex',
              open ? 'bg-linear-to-br from-primary to-secondary text-white shadow-md shadow-primary/30' : 'bg-white/15 text-white',
            )}
          >
            {icon}
          </span>
          <span
            className={cn(
              'truncate text-[0.9rem] leading-tight font-semibold transition-colors duration-300 @md:text-base @xl:text-lg',
              open ? 'text-heading' : 'text-white',
            )}
          >
            {title}
          </span>
          <span
            className={cn(
              'hidden shrink-0 rounded-full px-1.5 py-0.5 text-[0.65rem] leading-none font-semibold transition-colors duration-300 @xl:block',
              open ? 'bg-primary/10 text-primary' : 'bg-white/20 text-white',
            )}
          >
            {count}
          </span>
        </button>
        {!compact && <div className="mt-3">{children}</div>}
      </div>
    </div>
  )
}

interface GroupButtonsProps {
  groups: NoticeGroup[]
  chosenId?: string
  onChoose: (id: string) => void
  /** How many announcements a group has, shown on its button. */
  count: (group: NoticeGroup) => number
  /** Accessible name of the set of buttons. */
  label: string
  /** The list the buttons control. */
  panelId: string
  /** The layoutId of the chosen button's pill. */
  pillId: string
  /** On the white sheet (its half is open) rather than on the coloured header. */
  onSheet: boolean
  /** Phones: one row that swipes sideways when the buttons do not fit, rather than wrapping onto a second line. */
  row?: boolean
}

/** The Announcements' group buttons (Student, Staff, Downloads...). */
function GroupButtons({ groups, chosenId, onChoose, count, label, panelId, pillId, onSheet, row }: GroupButtonsProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'isolate flex',
        // Edge to edge, so the row swipes under the card's sides; no scrollbar, the cut-off button shows there is more.
        row ? '-mx-4 gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden' : 'flex-wrap gap-1.5',
      )}
    >
      {groups.map((item) => {
        const chosen = item.id === chosenId
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={chosen}
            aria-controls={panelId}
            onClick={() => onChoose(item.id)}
            className={cn(
              'relative flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full font-medium transition-colors duration-300',
              // In the header half they grow to fill it, so when they do not fit in one line they wrap tidily
              // (two over one), as wide as the search box in the other half.
              row ? 'px-3.5 text-sm' : 'grow justify-center px-2.5 text-xs @md:px-3 @md:text-sm @xl:px-3.5',
              onSheet
                ? chosen
                  ? 'text-white'
                  : 'bg-primary/8 text-primary hover:bg-primary/15'
                : chosen
                  ? 'text-primary'
                  : 'bg-white/15 text-white hover:bg-white/25',
            )}
          >
            {/* The chosen button's pill slides from one button to the other (one shared element, see layoutId):
                the brand gradient on the open sheet, white on the coloured header. */}
            {chosen && (
              <motion.span
                layoutId={pillId}
                transition={pillSpring}
                aria-hidden
                className={cn(
                  'absolute inset-0 z-1 rounded-full',
                  onSheet ? 'bg-linear-to-r from-primary to-secondary shadow-md shadow-primary/30' : 'bg-white',
                )}
              />
            )}
            <span className="relative z-2">{item.label}</span>
            {/* Counts only on a wide card (like the titles' counts and icons), so both buttons fit side by side, or
                in the sideways row on phones, which has room for them. */}
            <span
              className={cn(
                'relative z-2 rounded-full px-1.5 py-0.5 text-[0.65rem] leading-none font-semibold',
                row ? 'inline' : 'hidden @xl:inline',
                chosen ? (onSheet ? 'bg-white/25' : 'bg-primary/10') : onSheet ? 'bg-primary/10' : 'bg-white/20',
              )}
            >
              {count(item)}
            </span>
          </button>
        )
      })}
    </div>
  )
}

interface SearchBoxProps {
  value: string
  onChange: (value: string) => void
  label: string
  /** On the white sheet (its half is open) rather than on the coloured header. */
  onSheet: boolean
  /** Phones: full width under the tabs, taller, with 16px text (smaller text makes iPhones zoom in on focus). */
  large?: boolean
}

/** The noticeboard's search box. Escape clears it. */
function SearchBox({ value, onChange, label, onSheet, large }: SearchBoxProps) {
  return (
    <div className="relative">
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') onChange('')
        }}
        placeholder={label}
        aria-label={label}
        className={cn(
          'peer w-full text-ellipsis rounded-full border transition-colors focus:outline-none',
          large ? 'h-11 pr-4 pl-10 text-base' : 'h-9 pr-2 pl-7 text-xs @md:pr-3 @md:pl-8 @md:text-sm',
          onSheet
            ? 'border-line bg-surface/70 text-heading placeholder:text-body/60 focus:border-primary focus:bg-white'
            : 'border-white/25 bg-white/15 text-white placeholder:text-white/75 focus:border-white focus:bg-white focus:text-heading focus:placeholder:text-body/60',
        )}
      />
      {/* After the input so it can follow the input's focus (peer-focus); it turns to the brand colour. */}
      <FiSearch
        aria-hidden
        className={cn(
          'pointer-events-none absolute top-1/2 -translate-y-1/2 transition-colors peer-focus:text-primary',
          large ? 'left-4 text-base' : 'left-2.5 text-sm @md:left-3',
          onSheet ? 'text-primary/70' : 'text-white/80',
        )}
      />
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
  onOpen?: (notice: Notice) => void
  /** Phones and touch screens: a few notices in the page itself, with a "Show more" button, instead of the scrolling box. */
  paged?: boolean
  showMoreLabel: string
}

/** How many notices the paged list shows at first, and how many more each "Show more" adds. */
const PAGE_SIZE = 4

function NoticeList({ label, items, newLabel, emptyLabel, onOpen, paged, showMoreLabel }: NoticeListProps) {
  const [shown, setShown] = useState(PAGE_SIZE)

  if (items.length === 0) {
    return <p className={cn('flex items-center justify-center px-6 text-center text-sm', paged ? 'py-14' : 'h-96')}>{emptyLabel}</p>
  }

  const rows = (list: Notice[]) => (
    <ul>
      {list.map((notice) => (
        <li key={notice.id}>
          <NoticeItem notice={notice} newLabel={newLabel} onOpen={onOpen && (() => onOpen(notice))} />
        </li>
      ))}
    </ul>
  )

  if (paged) {
    const hidden = items.length - shown
    return (
      <div role="region" aria-label={label}>
        {rows(items.slice(0, shown))}
        {hidden > 0 && (
          <button
            type="button"
            onClick={() => setShown((count) => count + PAGE_SIZE)}
            className="flex w-full cursor-pointer items-center justify-center gap-2 py-3.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
          >
            {showMoreLabel}
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs leading-none">{hidden}</span>
            <FiChevronDown aria-hidden />
          </button>
        )}
      </div>
    )
  }

  return (
    <AutoScrollArea label={label} className="h-96">
      {rows(items)}
    </AutoScrollArea>
  )
}
