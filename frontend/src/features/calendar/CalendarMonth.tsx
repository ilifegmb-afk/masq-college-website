import { useEffect, useId, useRef } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { FiChevronDown, FiChevronLeft, FiChevronRight, FiStar } from 'react-icons/fi'
import { useFormatters, useMediaQuery, usePrefersReducedMotion } from '@/hooks'
import { cn } from '@/lib'
import type { AcademicYear, CalendarEntry } from '@/types/calendar'
import { addDays, daysOf, isSunday, weekdayOf } from './dates'
import { entryTone } from './entryTone'
import type { EntryTone } from './entryTone'

interface CalendarMonthProps {
  /** Every academic year with a calendar (the latest first), and the one shown, e.g. "2026-2027". */
  years: AcademicYear[]
  year: string
  onYearChange: (year: string) => void
  /** The months of the academic year (June to May), as yyyy-mm. */
  months: string[]
  onMonthChange: (month: string) => void
  /** The month shown, as yyyy-mm. */
  month: string
  /** Each date of the month that has something on it, with its entries (a holiday first). */
  byDate: Map<string, CalendarEntry[]>
  today: string
  /** The day the keyboard is on: Tab reaches the month on this day, and the arrow keys move it. */
  selected: string
  /** Whether the selected day is shown in a day panel beside the calendar, so it is ringed (and a click shows it there). */
  markSelected: boolean
  /** 1 when moving to a later month (the page flips up), -1 to an earlier one (the earlier page flips down). */
  direction: 1 | -1
  canGoBack: boolean
  canGoForward: boolean
  /** `open` is true when the visitor clicked the day (or pressed Enter on it), to show its description. */
  onSelect: (date: string, open?: boolean) => void
  onStep: (step: 1 | -1) => void
  /** Goes back to today's month; left out when today is not in this academic year. */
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
const WEEKS = 6

/** Arrow keys move the selected day: a day to either side, or a week up or down. */
const keySteps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

/**
 * One month as a page of a wall calendar, bound by a wire spiral along its top with the pad's next sheets peeking out
 * below. The page has a brand-gradient band to choose the month and the academic year (two dropdowns, and Today /
 * previous / next buttons), the days of the
 * week (Sunday first) and a box for each day, then a legend. Changing month turns the page over the spiral.
 *
 * The days form one compact grid divided by thin lines: each day its date in the middle and a short coloured mark under
 * it for each thing on (brand blue, green for a holiday, gold for a special day). Today is filled with the brand
 * gradient, a band of light sweeping across it now and then (as across the logo in the header); Sundays are grey and
 * holidays tinted light green. Clicking a day shows what is on in the day panel beside the calendar (the day is ringed),
 * or in a popup where there is no panel.
 */
export function CalendarMonth({
  years,
  year,
  onYearChange,
  months,
  onMonthChange,
  month,
  byDate,
  today,
  selected,
  markSelected,
  direction,
  canGoBack,
  canGoForward,
  onSelect,
  onStep,
  onToday,
}: CalendarMonthProps) {
  const { dateAs } = useFormatters()
  const reducedMotion = usePrefersReducedMotion()
  // Phones: short names in the two dropdowns, so the whole top band stays on one line.
  const phone = useMediaQuery('(max-width: 639px)')
  const gridRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  // The month dropdown is on the page that turns away, so the new page's dropdown takes over the focus.
  const monthPicked = useRef(false)
  useEffect(() => {
    if (!monthPicked.current) return
    monthPicked.current = false
    rootRef.current?.querySelector<HTMLSelectElement>(`select[data-month="${month}"]`)?.focus({ preventScroll: true })
  }, [month])

  const days = daysOf(month)
  // Six weeks of seven days from the Sunday on or before the 1st, so the 1st falls under its weekday.
  const gridStart = addDays(days[0], -weekdayOf(days[0]))
  const weeks = Array.from({ length: WEEKS }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => addDays(gridStart, week * 7 + weekday)),
  )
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
    // Grows to the height it is given (the page fills the screen), its six weeks sharing the room equally.
    <div ref={rootRef} className="relative isolate flex min-h-0 flex-1 flex-col pt-4 pb-3">
      <span aria-hidden className="absolute inset-x-2 top-6 bottom-1.5 -z-10 rounded-2xl border border-line bg-white shadow-sm sm:inset-x-3" />
      <span aria-hidden className="absolute inset-x-4 top-8 bottom-0 -z-20 rounded-2xl border border-line bg-surface sm:inset-x-6" />
      <Spiral />

      {/* A long perspective: the page tilts towards the viewer only a little as it turns, staying within its column. */}
      <div className="relative flex min-h-0 flex-1 flex-col" style={{ perspective: '4500px' }}>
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
            className="flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-lg shadow-heading/10"
          >
            {/* The page's top band, under the spiral: the month and the academic year, with Today / previous / next,
                all on one line (smaller on phones). */}
            <div className="flex items-center justify-between gap-1.5 bg-linear-to-r from-primary to-secondary px-2.5 pt-7 pb-2.5 sm:gap-3 sm:px-5">
              <h2 className="sr-only">{dateAs(month, { month: 'long', year: 'numeric' })}</h2>
              <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                <BandSelect
                  label="Month"
                  value={month}
                  data-month={month}
                  onChange={(next) => {
                    monthPicked.current = true
                    onMonthChange(next)
                  }}
                  options={months.map((value) => ({ value, label: dateAs(value, { month: phone ? 'short' : 'long', year: 'numeric' }) }))}
                  className="text-xs sm:text-base"
                />
                {years.length > 1 && (
                  <BandSelect
                    label="Academic year"
                    value={year}
                    onChange={onYearChange}
                    // "2026-2027" -> "2026 – 2027", or "2026–27" on phones
                    options={years.map((option) => ({ value: option.year, label: phone ? option.year.replace(/-\d\d/, '–') : option.year.replace('-', ' – ') }))}
                    className="text-xs sm:text-sm"
                  />
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                {onToday && (
                  <button
                    type="button"
                    onClick={onToday}
                    disabled={today.startsWith(month)}
                    className="h-8 rounded-full border border-white/45 px-2 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-50 sm:px-4 sm:text-sm"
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

            <div className="flex min-h-0 flex-1 flex-col p-1.5 sm:p-2.5">
              <div
                ref={gridRef}
                role="group"
                aria-label={dateAs(month, { month: 'long', year: 'numeric' })}
                onKeyDown={onKeyDown}
                className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-line"
              >
                {/* The days of the week, as the grid's top row: centred on phones, lined up with the dates from sm. */}
                <div aria-hidden className="grid grid-cols-7 bg-surface/70">
                  {weekdays.map((weekday, index) => (
                    <span
                      key={weekday}
                      className={cn(
                        'py-1.5 text-center text-[0.7rem] font-semibold tracking-wider uppercase',
                        index === 0 ? 'text-slate-400' : 'text-body',
                      )}
                    >
                      <span className="sm:hidden">{dateAs(weekday, { weekday: 'narrow' })}</span>
                      <span className="hidden sm:inline">{dateAs(weekday, { weekday: 'short' })}</span>
                    </span>
                  ))}
                </div>

                {weeks.map((week) => (
                  <div key={week[0]} className="grid min-h-0 flex-1 grid-cols-7 grid-rows-1 border-t border-line">
                    {week.map((day) =>
                      day.startsWith(month) ? (
                        <DayBox
                          key={day}
                          day={day}
                          entries={byDate.get(day) ?? []}
                          isToday={day === today}
                          isShown={markSelected && day === selected}
                          tabbable={day === focusDay}
                          onSelect={onSelect}
                        />
                      ) : (
                        // The end of the month before and the start of the month after, faint, filling the six weeks.
                        <OtherMonthDay key={day} day={day} />
                      ),
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* What the colours mean. */}
            <ul
              aria-label="Legend"
              className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-line bg-surface/60 px-4 py-2 text-xs font-medium text-body sm:px-6"
            >
              <LegendItem swatch="rounded-[4px] bg-linear-to-br from-primary to-secondary shadow-sm shadow-primary/40">Today</LegendItem>
              <LegendItem swatch="rounded border border-slate-200 bg-slate-50">Sunday</LegendItem>
              <LegendItem swatch="rounded border border-emerald-200 bg-emerald-50">Holiday</LegendItem>
              <li className="inline-flex items-center gap-1.5">
                <FiStar aria-hidden className="size-3 fill-amber-400 text-amber-500" />
                Special day
              </li>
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

/** A day's least size. The weeks share whatever height the screen gives the month (from sm), so most days are taller. */
const DAY_SIZE = 'min-h-14 p-1 sm:min-h-11'

interface DayBoxProps {
  day: string
  entries: CalendarEntry[]
  isToday: boolean
  /** The day shown in the day panel beside the calendar (ringed); false where there is no panel. */
  isShown: boolean
  tabbable: boolean
  onSelect: (date: string, open?: boolean) => void
}

/**
 * A day's background and date colour, by kind of day: light green for a holiday, grey for a Sunday, else white. Today
 * (whatever else it is) stays white around its own gradient tile (see DayBox).
 */
const surfaces = {
  today: 'bg-white',
  holiday: 'bg-emerald-50/70 hover:bg-emerald-50',
  sunday: 'bg-slate-50/80 hover:bg-slate-100/70',
  plain: 'bg-white hover:bg-primary/4',
}
const dateColours = {
  today: 'text-white',
  holiday: 'text-emerald-700',
  sunday: 'text-slate-400',
  plain: 'text-heading',
}

/** Each kind of entry's short mark under the date (white on today's gradient). */
const marks: Record<EntryTone, string> = { event: 'bg-primary/55', holiday: 'bg-emerald-400', special: 'bg-amber-400' }

/** The most marks a day shows; days hardly ever have more. */
const MAX_MARKS = 3

/**
 * One day of the grid, kept small: its date in the middle, and under it a short coloured mark for each thing on that
 * day (brand blue, green for a holiday, gold for a special day, which also gets a small star in its corner). What the
 * marks stand for is told in the day panel beside the calendar, or in a popup where there is no panel.
 *
 * Today sits on a raised tile inside its cell: the brand gradient with a soft glow and a light corner, a band of light
 * sweeping across it now and then (as across the college logo in the header), and its date large and bold in white.
 */
function DayBox({ day, entries, isToday, isShown, tabbable, onSelect }: DayBoxProps) {
  const { dateAs } = useFormatters()
  const sunday = isSunday(day)
  const holiday = entries.some((entry) => entry.holiday)
  const special = entries.some((entry) => entry.special)
  const tone = isToday ? 'today' : holiday ? 'holiday' : sunday ? 'sunday' : 'plain'

  // What the day shows, in words, for screen readers.
  const label = [
    dateAs(day, { weekday: 'long', day: 'numeric', month: 'long' }),
    isToday && 'today',
    holiday ? 'holiday' : sunday && 'Sunday holiday',
    special && 'special day',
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
      aria-haspopup={isShown ? undefined : 'dialog'}
      aria-current={isToday ? 'date' : undefined}
      aria-label={label}
      title={entries.map((entry) => entry.title).join('\n') || undefined}
      className={cn(
        'group relative isolate flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden border-l border-line transition duration-200 first:border-l-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary',
        DAY_SIZE,
        surfaces[tone],
      )}
    >
      {/* Today's tile, behind the date. When it is the day open in the day panel, a thin ring around it. */}
      {isToday && (
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-1 -z-10 overflow-hidden rounded-xl bg-linear-to-br from-primary to-secondary shadow-lg shadow-primary/35 transition duration-200 group-hover:brightness-110',
            isShown && 'ring-2 ring-primary/40 ring-offset-2 ring-offset-white',
          )}
        >
          {/* A soft light in the top corner, for depth. */}
          <span className="absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgb(255_255_255/0.28),transparent_55%)]" />
          {/* The band of light, as across the college logo in the header. */}
          <span className="absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 animate-logo-shine bg-linear-to-r from-transparent via-white/35 to-transparent motion-reduce:hidden" />
        </span>
      )}

      {/* Any other day open in the day panel: a ring inside its edge. */}
      {isShown && !isToday && <span aria-hidden className="pointer-events-none absolute inset-1 rounded-lg ring-2 ring-primary/70" />}

      {special && (
        <FiStar
          aria-hidden
          className={cn('absolute top-1.5 right-1.5 size-3', isToday ? 'fill-amber-300 text-amber-200' : 'fill-amber-400 text-amber-500')}
        />
      )}

      <span
        aria-hidden
        className={cn(
          'grid place-items-center',
          isToday ? 'text-lg leading-none font-bold sm:text-2xl' : 'text-sm font-semibold sm:text-base',
          dateColours[tone],
        )}
      >
        {Number(day.slice(8))}
      </span>

      {/* A short mark for each entry (always a little room for them, so the dates line up). */}
      <span aria-hidden className="flex h-1 items-center gap-1">
        {entries.slice(0, MAX_MARKS).map((entry) => (
          <span key={entry.id} className={cn('h-1 w-3 rounded-full sm:w-4', isToday ? 'bg-white/85' : marks[entryTone(entry)])} />
        ))}
      </span>
    </button>
  )
}

/** A day of the month before or after: faint and not clickable, filling the six weeks. */
function OtherMonthDay({ day }: { day: string }) {
  return (
    <span aria-hidden className={cn('flex flex-col items-center justify-center gap-1.5 border-l border-line bg-surface/40 first:border-l-0', DAY_SIZE)}>
      <span className="text-sm font-semibold text-body/35 sm:text-base">{Number(day.slice(8))}</span>
      <span className="h-1" />
    </span>
  )
}

interface BandSelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  className?: string
  'data-month'?: string
}

/** A dropdown on the gradient band: see-through white with an arrow. The browser draws its list. */
function BandSelect({ label, value, onChange, options, className, 'data-month': dataMonth }: BandSelectProps) {
  const id = useId()
  return (
    <span className="relative min-w-0">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value={value}
        data-month={dataMonth}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          'h-8 w-full cursor-pointer appearance-none rounded-md bg-white/15 pr-5 pl-2 font-semibold sm:pr-7 sm:pl-2.5 text-white ring-1 ring-white/25 transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
          className,
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="text-sm text-heading">
            {option.label}
          </option>
        ))}
      </select>
      <FiChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-1 -translate-y-1/2 text-xs text-white/85 sm:right-2 sm:text-base" />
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
      className="grid size-7 place-items-center rounded-full bg-white/15 text-base sm:size-8 sm:text-lg text-white transition-colors hover:bg-white hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-35"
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
