import { motion } from 'motion/react'
import { FiStar, FiX } from 'react-icons/fi'
import { Modal } from '@/components/ui'
import { useFormatters } from '@/hooks'
import { cn, modalItem } from '@/lib'
import type { CalendarEntry } from '@/types/calendar'
import { endOf, isSunday } from './dates'
import { entryTone } from './entryTone'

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
 * A clicked day, described in a popup with a close button: the date in a coloured tile (gradient for today, light
 * green for a holiday, soft gold for a special day, grey for a Sunday), the weekday and full date, whether it is a
 * working day or a holiday (and a special day), and then what is on: each entry's title, its dates if it runs over
 * several days, and its description. A special day's entry sits in a soft gold box with a star.
 */
export function DayDescription({ date, entries, today, open, onClose }: DayDescriptionProps) {
  const { dateAs } = useFormatters()
  const isToday = date === today
  const sunday = isSunday(date)
  const holiday = entries.some((entry) => entry.holiday)
  const special = entries.some((entry) => entry.special)
  const tone = isToday ? 'today' : holiday ? 'holiday' : special ? 'special' : sunday ? 'sunday' : 'plain'

  const status = holiday
    ? { label: 'Holiday', className: 'bg-emerald-100 text-emerald-700' }
    : sunday
      ? { label: 'Sunday holiday', className: 'bg-slate-200 text-slate-600' }
      : { label: 'Working day', className: 'bg-primary/8 text-primary' }

  return (
    <Modal open={open} onClose={onClose} labelledBy={TITLE_ID} size="lg">
      {/* A holiday tints the popup light green, a special day soft gold. Scrolls inside when a day has more than the
          screen holds. */}
      <div
        className={cn(
          'relative max-h-[calc(100svh-2rem)] overflow-y-auto bg-linear-to-br p-5 sm:p-6',
          holiday
            ? 'from-emerald-50 via-white to-emerald-50/60'
            : special
              ? 'from-amber-50 via-white to-amber-50/60'
              : 'from-primary/6 via-white to-secondary/8',
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 flex size-9 cursor-pointer items-center justify-center rounded-full border border-line bg-white/95 text-lg text-heading shadow-sm transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <FiX aria-hidden />
        </button>

        <motion.p variants={modalItem} className="pr-10 text-xs font-semibold tracking-[0.16em] text-primary uppercase">
          Day description
        </motion.p>

        <motion.div variants={modalItem} className="mt-3 flex items-center gap-4">
          <div
            aria-hidden
            className={cn(
              'grid size-16 shrink-0 place-content-center rounded-xl text-center',
              {
                today: 'bg-linear-to-br from-primary to-secondary text-white shadow-md shadow-primary/30',
                holiday: 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200',
                special: 'bg-amber-100 text-amber-800 ring-1 ring-amber-200',
                sunday: 'bg-slate-100 text-slate-500 ring-1 ring-slate-200',
                plain: 'bg-heading text-white shadow-md shadow-heading/20',
              }[tone],
            )}
          >
            <span className="text-2xl leading-none font-bold">{Number(date.slice(8))}</span>
            <span className="mt-1 text-[0.65rem] font-semibold tracking-wider uppercase">{dateAs(date, { month: 'short' })}</span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-primary">
              {dateAs(date, { weekday: 'long' })}
              {isToday && (
                <span className="rounded-full bg-linear-to-r from-primary to-secondary px-2 py-0.5 text-[0.6rem] font-bold tracking-wider text-white uppercase">
                  Today
                </span>
              )}
              <span className={cn('rounded-full px-2 py-0.5 text-[0.65rem] font-semibold', status.className)}>{status.label}</span>
              {special && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[0.65rem] font-semibold text-amber-800">
                  <FiStar aria-hidden className="size-2.5 fill-amber-400 text-amber-500" />
                  Special day
                </span>
              )}
            </p>
            <h2 id={TITLE_ID} className="text-xl sm:text-2xl">
              {dateAs(date, { day: 'numeric', month: 'long', year: 'numeric' })}
            </h2>
          </div>
        </motion.div>

        <motion.div variants={modalItem} className="mt-5 border-t border-line pt-4">
          {entries.length > 0 ? (
            <ul className="divide-y divide-line">
              {entries.map((entry) => (
                <EntryItem key={entry.id} entry={entry} />
              ))}
            </ul>
          ) : (
            <p className="text-sm">
              {sunday ? 'Weekly holiday. The college is closed on Sundays.' : 'Regular working day. No exams, meetings or events.'}
            </p>
          )}
        </motion.div>
      </div>
    </Modal>
  )
}

/** How each kind of entry is set apart: a holiday or a special day in a soft box of its own, anything else a plain row. */
const entryStyles = {
  special: { row: 'my-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 first:mt-0 last:mb-0', bar: 'bg-amber-400', title: 'text-amber-900' },
  holiday: { row: 'my-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 first:mt-0 last:mb-0', bar: 'bg-emerald-400', title: 'text-emerald-800' },
  event: { row: 'py-3 first:pt-0 last:pb-0', bar: 'bg-primary/40', title: 'text-heading' },
}

/** One entry of the day, e.g. an HOD meeting, marked by a short bar down its left side (a special day also by a star). */
function EntryItem({ entry }: { entry: CalendarEntry }) {
  const { dateAs } = useFormatters()
  const tone = entryTone(entry)
  const style = entryStyles[tone]
  const end = endOf(entry)
  const sameYear = entry.startDate.slice(0, 4) === end.slice(0, 4)
  // A run of days shows its first and last day, e.g. "23 Nov – 12 Dec 2026".
  const range =
    end !== entry.startDate
      ? `${dateAs(entry.startDate, { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) })} – ${dateAs(end, { day: 'numeric', month: 'short', year: 'numeric' })}`
      : null

  return (
    <li className={cn('flex gap-3', style.row)}>
      <span aria-hidden className={cn('w-1 shrink-0 self-stretch rounded-full', style.bar)} />
      <div className="min-w-0">
        <p className={cn('flex items-center gap-1.5 font-semibold', style.title)}>
          {tone === 'special' && <FiStar aria-hidden className="size-3.5 shrink-0 fill-amber-400 text-amber-500" />}
          {entry.title}
        </p>
        {range && <p className="text-xs font-medium text-body">{range}</p>}
        {entry.description && <p className="mt-1 text-sm">{entry.description}</p>}
      </div>
    </li>
  )
}
