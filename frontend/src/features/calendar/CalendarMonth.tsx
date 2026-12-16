import { useRef } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { FiChevronLeft, FiChevronRight, FiStar } from 'react-icons/fi'
import { useFormatters, usePrefersReducedMotion } from '@/hooks'
import { cn } from '@/lib'
import type { CalendarEntry } from '@/types/calendar'
import { addDays, daysOf, isSunday, weekdayOf } from './dates'
import { entryTone } from './entryTone'
import type { EntryTone } from './entryTone'

interface CalendarMonthProps {
  /** The month shown, as yyyy-mm. */
  month: string
  /** Each date of the month that has something on it, with its entries (a holiday first). */
  byDate: Map<string, CalendarEntry[]>
  today: string
  /** The day the keyboard is on: Tab reaches the month on this day, and the arrow keys move it. */
  selected: string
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

/** The most entries a day lists (on larger screens); any more are counted as "+N more". */
const MAX_SHOWN = 2

/** Arrow keys move the selected day: a day to either side, or a week up or down. */
const keySteps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

/**
 * One month as a page of a wall calendar, bound by a wire spiral along its top with the pad's next sheets peeking out
 * below. The page has the month's name with Today / previous / next buttons on a brand-gradient band, the days of the
 * week (Sunday first) and a box for each day, then a legend. Changing month turns the page over the spiral.
 *
 * The days form one grid divided by thin lines, and each day reads on its own: its date at the top left with a word
 * beside it when it matters ("Holiday", "Today"), then what is on, written out in plain text, each entry with a thin
 * coloured rule on its left: brand blue, green for a holiday, gold with a star for a special day (College Day,
 * Graduation Day...). Sundays are grey and holidays tinted light green. Phones, too narrow for titles, show a short
 * coloured line per entry under the date. Clicking a day opens its description in a popup.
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
                    disabled={today.startsWith(month)}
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
              <div
                ref={gridRef}
                role="group"
                aria-label={dateAs(month, { month: 'long', year: 'numeric' })}
                onKeyDown={onKeyDown}
                className="overflow-hidden rounded-xl border border-line"
              >
                {/* The days of the week, as the grid's top row: centred on phones, lined up with the dates from sm. */}
                <div aria-hidden className="grid grid-cols-7 bg-surface/70">
                  {weekdays.map((weekday, index) => (
                    <span
                      key={weekday}
                      className={cn(
                        'py-2 text-center text-[0.7rem] font-semibold tracking-wider uppercase sm:px-3 sm:text-left',
                        index === 0 ? 'text-slate-400' : 'text-body',
                      )}
                    >
                      <span className="sm:hidden">{dateAs(weekday, { weekday: 'narrow' })}</span>
                      <span className="hidden sm:inline">{dateAs(weekday, { weekday: 'short' })}</span>
                    </span>
                  ))}
                </div>

                {weeks.map((week) => (
                  <div key={week[0]} className="grid grid-cols-7 border-t border-line">
                    {week.map((day) =>
                      day.startsWith(month) ? (
                        <DayBox
                          key={day}
                          day={day}
                          entries={byDate.get(day) ?? []}
                          isToday={day === today}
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
              className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line bg-surface/60 px-4 py-3 text-xs font-medium text-body sm:px-6"
            >
              <LegendItem swatch="rounded-full bg-primary">Today</LegendItem>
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

/** A day's size: on larger screens, room for its date line and two entries of up to two lines each. */
const DAY_SIZE = 'min-h-14 p-1 sm:min-h-28 sm:p-2'
const DATE_SIZE = 'grid size-6 shrink-0 place-items-center rounded-full text-sm font-semibold sm:size-7'

interface DayBoxProps {
  day: string
  entries: CalendarEntry[]
  isToday: boolean
  tabbable: boolean
  onSelect: (date: string, open?: boolean) => void
}

/** A day's background, by kind of day: light green for a holiday, grey for a Sunday, a faint blue for today, else white. */
const surfaces = {
  holiday: 'bg-emerald-50/70 hover:bg-emerald-50',
  sunday: 'bg-slate-50/80 hover:bg-slate-100/70',
  today: 'bg-primary/5 hover:bg-primary/8',
  plain: 'bg-white hover:bg-primary/4',
}
/** The colour of its date (today's is white, in the brand-coloured circle). */
const dateColours = { holiday: 'text-emerald-700', sunday: 'text-slate-400', today: '', plain: 'text-heading' }

/** Each kind of entry: its rule and text on larger screens, and its short line on phones. */
const entryStyles: Record<EntryTone, { rule: string; text: string; line: string }> = {
  event: { rule: 'border-primary/60', text: 'text-heading', line: 'bg-primary/50' },
  holiday: { rule: 'border-emerald-500', text: 'text-emerald-800', line: 'bg-emerald-400' },
  special: { rule: 'border-amber-400', text: 'text-amber-900', line: 'bg-amber-400' },
}

/**
 * One day of the grid, readable on its own: the date at the top left with "Holiday" or "Today" beside it (on wide
 * screens), then up to two of its entries written out (two lines each at most), a special day's with a gold star, and
 * "+N more" when there are others. Phones show a short coloured line per entry under the date instead.
 */
function DayBox({ day, entries, isToday, tabbable, onSelect }: DayBoxProps) {
  const { dateAs } = useFormatters()
  const sunday = isSunday(day)
  const holiday = entries.some((entry) => entry.holiday)
  const tone = holiday ? 'holiday' : sunday ? 'sunday' : isToday ? 'today' : 'plain'
  const word = holiday ? 'Holiday' : isToday ? 'Today' : null
  const shown = entries.slice(0, MAX_SHOWN)
  const more = entries.length - shown.length

  // What the day shows, in words, for screen readers.
  const label = [
    dateAs(day, { weekday: 'long', day: 'numeric', month: 'long' }),
    isToday && 'today',
    sunday && !holiday && 'Sunday holiday',
    entries.some((entry) => entry.special) && 'special day',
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
      aria-haspopup="dialog"
      aria-current={isToday ? 'date' : undefined}
      aria-label={label}
      className={cn(
        'flex min-w-0 cursor-pointer flex-col border-l border-line text-left transition-colors duration-200 first:border-l-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary',
        DAY_SIZE,
        surfaces[tone],
      )}
    >
      <span aria-hidden className="flex items-center justify-center gap-1 sm:justify-between">
        <span className={cn(DATE_SIZE, isToday ? 'bg-primary text-white' : dateColours[tone])}>{Number(day.slice(8))}</span>
        {word && (
          <span className={cn('hidden truncate text-[0.62rem] font-semibold tracking-wide uppercase lg:inline', holiday ? 'text-emerald-700' : 'text-primary')}>
            {word}
          </span>
        )}
      </span>

      {/* Phones: a short coloured line for each entry (up to three). */}
      {entries.length > 0 && (
        <span aria-hidden className="mt-1 flex flex-col items-center gap-0.5 sm:hidden">
          {entries.slice(0, 3).map((entry) => (
            <span key={entry.id} className={cn('h-1 w-5 rounded-full', entryStyles[entryTone(entry)].line)} />
          ))}
        </span>
      )}

      {/* Larger screens: the entries written out, each with a thin coloured rule on its left. */}
      {entries.length > 0 && (
        <span aria-hidden className="mt-1.5 hidden flex-col gap-1 sm:flex">
          {shown.map((entry) => {
            const style = entryStyles[entryTone(entry)]
            return (
              // A special day's star follows its title, in the line of text, so the title keeps the full width; long
              // words are hyphenated if they must break, never cut anywhere.
              <span
                key={entry.id}
                lang="en"
                className={cn(
                  'line-clamp-2 border-l-2 pl-1.5 text-[0.72rem] leading-snug font-medium hyphens-auto lg:text-[0.78rem]',
                  style.rule,
                  style.text,
                )}
              >
                {entry.title}
                {entry.special && <FiStar className="ml-1 inline size-3 -translate-y-px fill-amber-400 text-amber-500" />}
              </span>
            )
          })}
          {more > 0 && <span className="pl-2 text-[0.68rem] font-semibold text-body">+{more} more</span>}
        </span>
      )}
    </button>
  )
}

/** A day of the month before or after: faint and not clickable, filling the six weeks. */
function OtherMonthDay({ day }: { day: string }) {
  return (
    <span aria-hidden className={cn('flex flex-col items-center border-l border-line bg-surface/40 first:border-l-0 sm:items-start', DAY_SIZE)}>
      <span className={cn(DATE_SIZE, 'text-body/35')}>{Number(day.slice(8))}</span>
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
