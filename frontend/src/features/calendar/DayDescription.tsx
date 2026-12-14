import type { Ref } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useFormatters, usePrefersReducedMotion } from '@/hooks'
import { cn, easeSmooth } from '@/lib'
import type { CalendarEntry } from '@/types/calendar'
import { endOf, isSunday } from './dates'

interface DayDescriptionProps {
  date: string
  /** What is on that day, a holiday first. */
  entries: CalendarEntry[]
  today: string
  ref?: Ref<HTMLElement>
}

/**
 * The selected day, described under the calendar in a highlighted card: the date in a coloured tile (gradient for
 * today, rose for a holiday, grey for a Sunday), the weekday and full date, whether it is a working day or a holiday,
 * and then what is on: each entry's title, its dates if it runs over several days, and its description.
 */
export function DayDescription({ date, entries, today, ref }: DayDescriptionProps) {
  const { dateAs } = useFormatters()
  const reducedMotion = usePrefersReducedMotion()
  const isToday = date === today
  const sunday = isSunday(date)
  const holiday = entries.some((entry) => entry.holiday)
  const tone = isToday ? 'today' : holiday ? 'holiday' : sunday ? 'sunday' : 'plain'

  const status = holiday
    ? { label: 'Holiday', className: 'bg-rose-500 text-white shadow-sm shadow-rose-500/30' }
    : sunday
      ? { label: 'Sunday holiday', className: 'bg-slate-200 text-slate-600' }
      : { label: 'Working day', className: 'bg-emerald-100 text-emerald-700' }

  return (
    <section
      ref={ref}
      aria-labelledby="day-description-title"
      aria-live="polite"
      // A holiday turns the whole card rose, so it stands out at once.
      className={cn(
        'scroll-mt-24 rounded-2xl border bg-linear-to-br p-5 shadow-sm transition-colors duration-300 sm:p-6',
        holiday ? 'border-rose-300 from-rose-50 via-white to-rose-100/70' : 'border-primary/20 from-primary/6 via-white to-secondary/8',
      )}
    >
      <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">Day description</p>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={date}
          initial={{ opacity: 0, transform: reducedMotion ? 'translateY(0px)' : 'translateY(8px)' }}
          animate={{ opacity: 1, transform: 'translateY(0px)', transitionEnd: { transform: 'none' } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={{ duration: 0.3, ease: easeSmooth }}
        >
          <div className="mt-3 flex items-center gap-4">
            <div
              aria-hidden
              className={cn(
                'grid size-16 shrink-0 place-content-center rounded-xl text-center text-white shadow-md',
                {
                  today: 'bg-linear-to-br from-primary to-secondary shadow-primary/30',
                  holiday: 'bg-rose-500 shadow-rose-500/30',
                  sunday: 'bg-slate-400 shadow-slate-400/30',
                  plain: 'bg-heading shadow-heading/20',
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
              </p>
              <h3 id="day-description-title" className="text-xl sm:text-2xl">
                {dateAs(date, { day: 'numeric', month: 'long', year: 'numeric' })}
              </h3>
            </div>

          </div>

          <div className="mt-5 border-t border-line pt-4">
            {entries.length > 0 ? (
              <ul className="divide-y divide-line">
                {entries.map((entry) => (
                  <EntryItem key={entry.id} entry={entry} />
                ))}
              </ul>
            ) : (
              <p className="text-sm">
                {sunday
                  ? 'Weekly holiday. The college is closed on Sundays.'
                  : 'Regular working day. No exams, meetings or events.'}
              </p>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  )
}

/** One entry of the day, e.g. an HOD meeting. */
function EntryItem({ entry }: { entry: CalendarEntry }) {
  const { dateAs } = useFormatters()
  const end = endOf(entry)
  const sameYear = entry.startDate.slice(0, 4) === end.slice(0, 4)
  // A run of days shows its first and last day, e.g. "23 Nov – 12 Dec 2026".
  const range =
    end !== entry.startDate
      ? `${dateAs(entry.startDate, { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) })} – ${dateAs(end, { day: 'numeric', month: 'short', year: 'numeric' })}`
      : null

  return (
    <li
      className={cn(
        'flex gap-3',
        // A holiday sits in a rose box of its own; anything else is a plain row.
        entry.holiday ? 'my-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 first:mt-0 last:mb-0' : 'py-3 first:pt-0 last:pb-0',
      )}
    >
      <span aria-hidden className={cn('mt-1.5 size-2.5 shrink-0 rounded-full', entry.holiday ? 'bg-rose-500' : 'bg-primary')} />
      <div className="min-w-0">
        <p className={cn('font-semibold', entry.holiday ? 'text-rose-700' : 'text-heading')}>{entry.title}</p>
        {range && <p className="text-xs font-medium text-body">{range}</p>}
        {entry.description && <p className="mt-1 text-sm">{entry.description}</p>}
      </div>
    </li>
  )
}
