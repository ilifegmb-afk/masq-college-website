import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'
import { motion } from 'motion/react'
import { FiBookOpen, FiCalendar, FiCoffee, FiStar, FiSun, FiX } from 'react-icons/fi'
import { Modal } from '@/components/ui'
import { useFormatters } from '@/hooks'
import { cn, modalItem } from '@/lib'
import type { CalendarEntry } from '@/types/calendar'
import { endOf, isSunday } from './dates'
import { entryTone } from './entryTone'
import type { EntryTone } from './entryTone'

interface DayDescriptionProps {
  date: string
  /** What is on that day, a holiday first. */
  entries: CalendarEntry[]
  today: string
  open: boolean
  onClose: () => void
}

const TITLE_ID = 'day-description-title'

/**
 * A clicked day, described in a popup (on screens without the day panel beside the calendar): a top bar with
 * "Day description" and a close button, then the day itself (DayDetails).
 */
export function DayDescription({ date, entries, today, open, onClose }: DayDescriptionProps) {
  return (
    <Modal open={open} onClose={onClose} labelledBy={TITLE_ID} size="lg">
      {/* Scrolls inside when a day has more than the screen holds. */}
      <div className="max-h-[calc(100svh-2rem)] overflow-y-auto">
        <motion.div variants={modalItem} className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
          <PanelLabel />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-8 cursor-pointer place-items-center rounded-full border border-line bg-white text-heading transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <FiX aria-hidden />
          </button>
        </motion.div>
        <DayDetails date={date} entries={entries} today={today} titleId={TITLE_ID} />
      </div>
    </Modal>
  )
}

/** "Day description", over the popup and the day panel. */
export function PanelLabel() {
  return <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-primary uppercase">Day description</p>
}

interface DayDetailsProps {
  date: string
  /** What is on that day, a holiday first. */
  entries: CalendarEntry[]
  today: string
  /** The id of the day's heading (the date), unique on the page. */
  titleId: string
  className?: string
}

/** The date tile's colours, by kind of day. */
const tileStyles = {
  today: 'bg-linear-to-br from-primary to-secondary text-white shadow-md shadow-primary/30',
  holiday: 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200',
  special: 'bg-amber-100 text-amber-800 ring-1 ring-amber-200',
  sunday: 'bg-slate-100 text-slate-500 ring-1 ring-slate-200',
  plain: 'bg-heading text-white shadow-md shadow-heading/20',
}

/** The soft tint behind the day's header, by kind of day. */
const headerTints = {
  today: 'from-primary/8 to-secondary/5',
  holiday: 'from-emerald-50 to-emerald-50/30',
  special: 'from-amber-50 to-amber-50/30',
  sunday: 'from-slate-50 to-slate-50/30',
  plain: 'from-primary/5 to-secondary/3',
}

/**
 * One day described, in the popup or in the panel beside the calendar. A header, softly tinted by the kind of day: the
 * date in a coloured tile (gradient for today, light green for a holiday, soft gold for a special day, grey for a
 * Sunday) beside the weekday and the full date, then small labels: Today, Working day / Holiday / Sunday holiday, and
 * Special day. Under it, each entry as a card with an icon for its kind, its title, its dates when it runs
 * over several days, and its description; a day with nothing on says what kind of day it is.
 */
export function DayDetails({ date, entries, today, titleId, className }: DayDetailsProps) {
  const { dateAs } = useFormatters()
  const isToday = date === today
  const sunday = isSunday(date)
  const holiday = entries.some((entry) => entry.holiday)
  const special = entries.some((entry) => entry.special)
  const tone = isToday ? 'today' : holiday ? 'holiday' : special ? 'special' : sunday ? 'sunday' : 'plain'

  const status = holiday
    ? { label: 'Holiday', className: 'bg-emerald-100 text-emerald-700' }
    : sunday
      ? { label: 'Sunday holiday', className: 'bg-slate-200/80 text-slate-600' }
      : { label: 'Working day', className: 'bg-primary/8 text-primary' }

  return (
    <div className={className}>
      <motion.div variants={modalItem} className={cn('flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-linear-to-br px-4 py-2.5', headerTints[tone])}>
        <div className="flex items-center gap-3">
          <div aria-hidden className={cn('grid size-11 shrink-0 place-content-center rounded-xl text-center', tileStyles[tone])}>
            <span className="text-base leading-none font-bold">{Number(date.slice(8))}</span>
            <span className="mt-0.5 text-[0.55rem] leading-none font-semibold tracking-wider uppercase">{dateAs(date, { month: 'short' })}</span>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-primary">{dateAs(date, { weekday: 'long' })}</p>
            <h2 id={titleId} className="text-base leading-tight">
              {dateAs(date, { day: 'numeric', month: 'long', year: 'numeric' })}
            </h2>
          </div>
        </div>

        <p className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
          {isToday && <Chip className="bg-linear-to-r from-primary to-secondary text-white">Today</Chip>}
          <Chip className={status.className}>{status.label}</Chip>
          {special && (
            <Chip className="bg-amber-100 text-amber-800">
              <FiStar aria-hidden className="size-3 fill-amber-400 text-amber-500" />
              Special day
            </Chip>
          )}
        </p>
      </motion.div>

      <motion.div variants={modalItem} className="px-4 py-3">
        {entries.length > 0 ? (
          <ul className="space-y-2">
            {entries.map((entry) => (
              <EntryItem key={entry.id} entry={entry} />
            ))}
          </ul>
        ) : (
          <NothingOn sunday={sunday} />
        )}
      </motion.div>
    </div>
  )
}

function Chip({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-1 text-[0.65rem] leading-none font-semibold', className)}>
      {children}
    </span>
  )
}

/** Each kind of entry: its card, its icon and the icon's tile. */
const entryStyles: Record<EntryTone, { card: string; icon: IconType; iconTile: string }> = {
  event: { card: 'border-line bg-white', icon: FiCalendar, iconTile: 'bg-primary/8 text-primary' },
  holiday: { card: 'border-emerald-200 bg-emerald-50/60', icon: FiSun, iconTile: 'bg-emerald-100 text-emerald-700' },
  special: { card: 'border-amber-200 bg-amber-50/60', icon: FiStar, iconTile: 'bg-amber-100 text-amber-600 [&>svg]:fill-amber-400' },
}

/**
 * One entry of the day, e.g. an HOD meeting, as a card: an icon for its kind (a calendar, a sun for a holiday, a star for
 * a special day), its title, its first and last day if it runs over several days, and its description.
 */
function EntryItem({ entry }: { entry: CalendarEntry }) {
  const { dateAs } = useFormatters()
  const style = entryStyles[entryTone(entry)]
  const Icon = style.icon
  const end = endOf(entry)
  const sameYear = entry.startDate.slice(0, 4) === end.slice(0, 4)
  // A run of days shows its first and last day, e.g. "23 Nov – 12 Dec 2026".
  const range =
    end !== entry.startDate
      ? `${dateAs(entry.startDate, { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) })} – ${dateAs(end, { day: 'numeric', month: 'short', year: 'numeric' })}`
      : null

  return (
    <li className={cn('flex gap-2.5 rounded-lg border p-2.5 shadow-xs', style.card)}>
      <span aria-hidden className={cn('grid size-7 shrink-0 place-items-center rounded-md text-sm', style.iconTile)}>
        <Icon />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-snug font-semibold text-heading">{entry.title}</p>
        {range && (
          <p className="mt-0.5 flex items-center gap-1.5 text-[0.7rem] font-medium text-body">
            <FiCalendar aria-hidden className="size-3 shrink-0" />
            {range}
          </p>
        )}
        {entry.description && <p className="mt-1 text-xs leading-normal text-body">{entry.description}</p>}
      </div>
    </li>
  )
}

/** A day with nothing on: a Sunday, or a regular working day. */
function NothingOn({ sunday }: { sunday: boolean }) {
  const Icon = sunday ? FiCoffee : FiBookOpen
  return (
    <div className="flex flex-col items-center rounded-lg border border-dashed border-line px-4 py-4 text-center">
      <span aria-hidden className={cn('grid size-8 place-items-center rounded-full text-sm', sunday ? 'bg-slate-100 text-slate-500' : 'bg-primary/8 text-primary')}>
        <Icon />
      </span>
      <p className="mt-2 text-sm font-semibold text-heading">{sunday ? 'Weekly holiday' : 'Regular working day'}</p>
      <p className="mt-0.5 text-xs text-body">
        {sunday ? 'The college is closed on Sundays.' : 'Classes as per the timetable. No exams, meetings or events.'}
      </p>
    </div>
  )
}
