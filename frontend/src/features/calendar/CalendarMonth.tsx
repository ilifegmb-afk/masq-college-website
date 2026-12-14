import { useRef } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { useFormatters, usePrefersReducedMotion } from '@/hooks'
import { cn } from '@/lib'
import type { CalendarEntry } from '@/types/calendar'
import { addDays, daysOf, isSunday, weekdayOf } from './dates'

interface CalendarMonthProps {
  /** The month shown, as yyyy-mm. */
  month: string
  /** Each date of the month that has something on it, with its entries (a holiday first). */
  byDate: Map<string, CalendarEntry[]>
  today: string
  selected: string
  /** 1 when moving to a later month (the page flips up), -1 to an earlier one (the earlier page flips down). */
  direction: 1 | -1
  canGoBack: boolean
  canGoForward: boolean
  /** `reveal` is true when the visitor clicked the day, so its description can be scrolled into view. */
  onSelect: (date: string, reveal?: boolean) => void
  onStep: (step: 1 | -1) => void
  /** Goes back to today; left out when today is not in this academic year. */
  onToday?: () => void
}

/** A known Sunday, to name the days of the week from. */
const A_SUNDAY = '2023-01-01'

/** The page turn: how long it takes, its easing (gentle start, soft landing), and the page flat or turned up past the top. */
const TURN = 0.9
const TURN_EASE = [0.4, 0, 0.2, 1] as const
const FLAT = 'rotateX(0deg)'
const TURNED_UP = 'rotateX(100deg)'

/** Every month is drawn as six weeks, so the page keeps the same height from month to month. */
const GRID_DAYS = 42

/** Arrow keys move the selected day: a day to either side, or a week up or down. */
const keySteps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

/**
 * One month as a page of a wall calendar, bound by a wire spiral along its top with the pad's next sheets peeking out
 * below. The page has the month's name with Today / previous / next buttons on a brand-gradient band, the days of the
 * week (Sunday first) and a box for each day, then a legend. Changing month turns the page over the spiral.
 *
 * A day's box shows its date and, on larger screens, up to two of its entries as a dot and title (phones show only the
 * dots: rose for a holiday, blue for anything else). Today is in the brand gradient, Sundays are grey, and other
 * holidays are highlighted in rose with a "Holiday" tag. The selected day has a
 * blue ring; its description is shown under the card.
 */
export function CalendarMonth({
  month,
  byDate,
  today,
  selected,
  direction,
  canGoBack,
  canGoForward,
  onSelect,
  onStep,
  onToday,
}: CalendarMonthProps) {
  const { dateAs } = useFormatters()
  const reducedMotion = usePrefersReducedMotion()
  const gridRef = useRef<HTMLDivElement>(null)

  const days = daysOf(month)
  const leading = weekdayOf(days[0])
  const weekdays = Array.from({ length: 7 }, (_, index) => addDays(A_SUNDAY, index))
  // Only the selected day can be reached with Tab; the arrow keys move between days from there.
  const focusDay = selected.startsWith(month) ? selected : days[0]

  // The page turn. Whole `transform` strings, so the browser runs it on the graphics card; MotionConfig's reduced
  // motion does not cover them, so with reduced motion the pages only cross-fade. Going forward, the shown page flips
  // up over the spiral and uncovers the new month underneath; going back, the earlier page flips down over the spiral
  // onto the pad, and the shown page goes once it has landed. The turning page fades out as it nears the top (and in
  // as it leaves it), so it never pops out of sight at the edge.
  const flip: Variants = reducedMotion
    ? {
        enter: { opacity: 0 },
        center: { opacity: 1, transition: { duration: 0.25 } },
        exit: { opacity: 0, transition: { duration: 0.15 } },
      }
    : {
        enter: (side: number) => (side > 0 ? { transform: FLAT, opacity: 1 } : { transform: TURNED_UP, opacity: 0 }),
        center: (side: number) => ({
          transform: FLAT,
          opacity: 1,
          zIndex: 1,
          transition: {
            duration: TURN,
            ease: TURN_EASE,
            zIndex: { duration: 0 },
            opacity: side > 0 ? { duration: 0 } : { duration: TURN * 0.45, ease: 'easeOut' },
          },
        }),
        exit: (side: number) =>
          side > 0
            ? {
                transform: TURNED_UP,
                opacity: [1, 1, 0, 0],
                zIndex: 2,
                transition: {
                  duration: TURN,
                  ease: TURN_EASE,
                  zIndex: { duration: 0 },
                  opacity: { duration: TURN, times: [0, 0.35, 0.72, 1], ease: 'linear' },
                },
              }
            : { zIndex: 0, opacity: 0, transition: { zIndex: { duration: 0 }, opacity: { delay: TURN, duration: 0 } } },
      }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = keySteps[event.key]
    if (step === undefined) return
    const next = addDays(focusDay, step)
    if (!next.startsWith(month)) return
    event.preventDefault()
    onSelect(next)
    requestAnimationFrame(() => gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${next}"]`)?.focus())
  }

  return (
    // Room above the page for the spiral, and below it for the pad's next sheets.
    <div className="relative isolate pt-4 pb-3">
      <span aria-hidden className="absolute inset-x-2 top-6 bottom-1.5 -z-10 rounded-2xl border border-line bg-white shadow-sm sm:inset-x-3" />
      <span aria-hidden className="absolute inset-x-4 top-8 bottom-0 -z-20 rounded-2xl border border-line bg-surface sm:inset-x-6" />
      <Spiral />

      {/* A long perspective: the page tilts towards the viewer only a little as it turns, staying within its column. */}
      <div className="relative" style={{ perspective: '4500px' }}>
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={month}
            custom={direction}
            variants={flip}
            initial="enter"
            animate="center"
            exit="exit"
            // Hinged along its top edge, under the spiral.
            style={{ transformOrigin: '50% 0%', backfaceVisibility: 'hidden' }}
            className="w-full overflow-hidden rounded-2xl border border-line bg-white shadow-lg shadow-heading/10"
          >
            {/* The page's top band, under the spiral: the month, with Today / previous / next. */}
            <div className="flex items-center justify-between gap-3 bg-linear-to-r from-primary to-secondary px-4 pt-8 pb-4 sm:px-6">
              <h2 className="text-lg text-white sm:text-2xl">{dateAs(month, { month: 'long', year: 'numeric' })}</h2>
              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                {onToday && (
                  <button
                    type="button"
                    onClick={onToday}
                    disabled={selected === today}
                    className="h-9 rounded-full border border-white/45 px-3 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-50 sm:px-4"
                  >
                    Today
                  </button>
                )}
                <RoundButton label="Previous month" disabled={!canGoBack} onClick={() => onStep(-1)}>
                  <FiChevronLeft />
                </RoundButton>
                <RoundButton label="Next month" disabled={!canGoForward} onClick={() => onStep(1)}>
                  <FiChevronRight />
                </RoundButton>
              </div>
            </div>

            <div className="p-2 sm:p-4">
              <div aria-hidden className="grid grid-cols-7 gap-1 pb-2 sm:gap-2">
                {weekdays.map((weekday, index) => (
                  <span
                    key={weekday}
                    className={cn('text-center text-xs font-semibold uppercase', index === 0 ? 'text-rose-500' : 'text-body')}
                  >
                    <span className="sm:hidden">{dateAs(weekday, { weekday: 'narrow' })}</span>
                    <span className="hidden sm:inline">{dateAs(weekday, { weekday: 'short' })}</span>
                  </span>
                ))}
              </div>

              <div
                ref={gridRef}
                role="group"
                aria-label={dateAs(month, { month: 'long', year: 'numeric' })}
                onKeyDown={onKeyDown}
                className="grid grid-cols-7 gap-1 sm:gap-2"
              >
                {/* The end of the month before, so the 1st falls under its weekday. */}
                {Array.from({ length: leading }, (_, index) => (
                  <OtherMonthDay key={`before-${index}`} day={addDays(days[0], index - leading)} />
                ))}
                {days.map((day) => (
                  <DayBox
                    key={day}
                    day={day}
                    entries={byDate.get(day) ?? []}
                    isToday={day === today}
                    isSelected={day === selected}
                    tabbable={day === focusDay}
                    onSelect={onSelect}
                  />
                ))}
                {/* The start of the month after, to fill the six weeks. */}
                {Array.from({ length: GRID_DAYS - leading - days.length }, (_, index) => (
                  <OtherMonthDay key={`after-${index}`} day={addDays(days[days.length - 1], index + 1)} />
                ))}
              </div>
            </div>

            {/* What the colours mean. */}
            <ul
              aria-label="Legend"
              className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line bg-surface/60 px-4 py-3 text-xs font-medium text-body sm:px-6"
            >
              <LegendItem swatch="rounded bg-linear-to-br from-primary to-secondary">Today</LegendItem>
              <LegendItem swatch="rounded border border-slate-300 bg-slate-100">Sunday</LegendItem>
              <LegendItem swatch="rounded border border-rose-300 bg-linear-to-br from-rose-200 to-rose-50">Holiday</LegendItem>
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

/** Rings: 8 on phones, 12 on small tablets, 16 from there up. */
const RINGS = Array.from({ length: 16 }, (_, index) => (index < 8 ? '' : index < 12 ? 'hidden sm:block' : 'hidden md:block'))

/**
 * The wire spiral binding along the top of the page: each ring a metal loop coming over the page's top edge into a
 * punched hole. It stays still while the pages turn under it. Plain elements, nothing animated.
 */
function Spiral() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-6 top-0 z-10 flex justify-between sm:inset-x-10">
      {RINGS.map((visibility, index) => (
        <span key={index} className={cn('relative h-9 w-3', visibility)}>
          <span className="absolute bottom-0 left-1/2 size-3 -translate-x-1/2 rounded-full bg-heading/75 shadow-[inset_0_1px_2px_rgb(0_0_0/0.6)]" />
          <span className="absolute top-0 left-1/2 h-7.5 w-1.5 -translate-x-1/2 rounded-full bg-linear-to-r from-slate-500 via-slate-100 to-slate-400 shadow-[0_1px_2px_rgb(0_0_0/0.35)]" />
        </span>
      ))}
    </div>
  )
}

interface DayBoxProps {
  day: string
  entries: CalendarEntry[]
  isToday: boolean
  isSelected: boolean
  tabbable: boolean
  onSelect: (date: string, reveal?: boolean) => void
}

/** The box of one day. */
function DayBox({ day, entries, isToday, isSelected, tabbable, onSelect }: DayBoxProps) {
  const { dateAs } = useFormatters()
  const sunday = isSunday(day)
  const holiday = entries.some((entry) => entry.holiday)
  const tone = isToday ? 'today' : holiday ? 'holiday' : sunday ? 'sunday' : 'plain'
  const shown = entries.slice(0, 2)
  const more = entries.length - shown.length

  // What the box shows, in words, for screen readers.
  const label = [
    dateAs(day, { weekday: 'long', day: 'numeric', month: 'long' }),
    isToday && 'today',
    sunday && !holiday && 'Sunday holiday',
    ...entries.map((entry) => entry.title),
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <button
      type="button"
      data-date={day}
      tabIndex={tabbable ? 0 : -1}
      onClick={() => onSelect(day, true)}
      aria-pressed={isSelected}
      aria-current={isToday ? 'date' : undefined}
      aria-label={label}
      className={cn(
        'flex min-h-13 min-w-0 flex-col items-center rounded-lg border p-1 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-24 sm:items-stretch sm:p-2',
        {
          today: 'border-transparent bg-linear-to-br from-primary to-secondary text-white shadow-md shadow-primary/30',
          holiday: 'border-rose-300 bg-linear-to-br from-rose-100 to-rose-50 shadow-sm shadow-rose-200/70 hover:border-rose-400',
          sunday: 'border-slate-200 bg-slate-100 hover:border-slate-300',
          plain: 'border-line bg-white hover:border-primary/40 hover:bg-primary/5',
        }[tone],
        isSelected && 'ring-2 ring-primary ring-offset-2',
      )}
    >
      <span aria-hidden className="flex w-full items-center justify-center gap-1 sm:justify-between">
        <span
          className={cn(
            'text-sm font-bold sm:text-base',
            { today: 'text-white', holiday: 'text-rose-600', sunday: 'text-slate-400', plain: 'text-heading' }[tone],
          )}
        >
          {Number(day.slice(8))}
        </span>
        {isToday && <span className="hidden text-[0.6rem] font-bold tracking-wider uppercase sm:inline">Today</span>}
        {/* A holiday is tagged in solid rose, so it stands out from the other days. */}
        {tone === 'holiday' && (
          <span className="hidden rounded-full bg-rose-500 px-1.5 py-0.5 text-[0.55rem] font-bold tracking-wider text-white uppercase shadow-sm shadow-rose-500/30 sm:inline">
            Holiday
          </span>
        )}
      </span>

      {/* Phones: a dot for each entry (up to three). */}
      {entries.length > 0 && (
        <span aria-hidden className="mt-1 flex gap-0.5 sm:hidden">
          {entries.slice(0, 3).map((entry) => (
            <span key={entry.id} className={cn('size-1.5 rounded-full', dotColour(entry, isToday))} />
          ))}
        </span>
      )}

      {/* Larger screens: up to two entries as a dot and title (up to two lines each), then how many more. */}
      {entries.length > 0 && (
        <span aria-hidden className="mt-1.5 hidden min-w-0 flex-col gap-1 sm:flex">
          {shown.map((entry) => (
            <span key={entry.id} className="flex min-w-0 items-start gap-1.5">
              <span className={cn('mt-1 size-1.5 shrink-0 rounded-full', dotColour(entry, isToday))} />
              <span
                className={cn(
                  'line-clamp-2 text-[0.7rem] leading-tight font-medium break-words',
                  isToday ? 'text-white' : entry.holiday ? 'font-semibold text-rose-700' : 'text-heading',
                )}
              >
                {entry.title}
              </span>
            </span>
          ))}
          {more > 0 && (
            <span className={cn('pl-3 text-[0.65rem] font-semibold', isToday ? 'text-white/85' : 'text-body')}>+{more} more</span>
          )}
        </span>
      )}
    </button>
  )
}

/** The dot beside an entry: rose for a holiday, blue for anything else, white on today's gradient. */
const dotColour = (entry: CalendarEntry, isToday: boolean) => (isToday ? 'bg-white' : entry.holiday ? 'bg-rose-500' : 'bg-primary')

/** A day of the month before or after, faint and not clickable, filling the six weeks. */
function OtherMonthDay({ day }: { day: string }) {
  return (
    <span aria-hidden className="flex min-h-13 flex-col items-center rounded-lg p-1 sm:min-h-24 sm:items-start sm:p-2">
      <span className="text-sm font-semibold text-body/35 sm:text-base">{Number(day.slice(8))}</span>
    </span>
  )
}

function RoundButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-9 place-items-center rounded-full bg-white/15 text-lg text-white transition-colors hover:bg-white hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-35"
    >
      {children}
    </button>
  )
}

function LegendItem({ swatch, children }: { swatch: string; children: ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5">
      <span aria-hidden className={cn('size-3', swatch)} />
      {children}
    </li>
  )
}
