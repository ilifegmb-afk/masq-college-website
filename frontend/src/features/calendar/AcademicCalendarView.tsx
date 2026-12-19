import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FiChevronLeft, FiChevronRight, FiInfo } from 'react-icons/fi'
import { BlurFade } from '@/components/ui'
import { useMediaQuery } from '@/hooks'
import type { AcademicCalendar, AcademicYear } from '@/types/calendar'
import { CalendarDownload } from './CalendarDownload'
import { CalendarMonth } from './CalendarMonth'
import { CalendarSidebar } from './CalendarSidebar'
import { DayDescription, DayDetails, PanelLabel } from './DayDescription'
import { addDays, daysOf, entriesByDate, entriesOfMonth, monthsFrom, todayIso } from './dates'

/** The space left under the calendar, at the bottom of the screen (px). */
const FIT_GAP = 12

/** Where there is room for the day panel beside the calendar (Tailwind's xl). */
const PANEL_QUERY = '(min-width: 80rem)'

interface AcademicCalendarViewProps {
  calendar: AcademicCalendar
  /** Every academic year with a calendar (the latest first), and the one chosen, for the year switcher. */
  years: AcademicYear[]
  year: string
  onYearChange: (year: string) => void
}

/**
 * The academic year's calendar, as the whole page, sized to end at the bottom of the screen so nothing needs scrolling:
 * the academic year and its months (June to May) on the left (a row on top on smaller screens), the open month as a
 * compact calendar, and on wide screens a day panel on the right with what is on the selected day (today at first) and
 * the PDF downloads. A click on a day shows it in the panel; where there is no panel, it opens in a popup, and the
 * downloads sit under the calendar. It opens on the current month (or on the first month, when today is outside this
 * academic year): give it a new key for each year, so another year opens afresh.
 */
export function AcademicCalendarView({ calendar, years, year, onYearChange }: AcademicCalendarViewProps) {
  const [today] = useState(todayIso)
  const months = useMemo(() => monthsFrom(calendar.firstMonth, 12), [calendar.firstMonth])
  const currentMonth = months.find((month) => today.startsWith(month))
  const hasPanel = useMediaQuery(PANEL_QUERY)

  const [month, setMonth] = useState(currentMonth ?? months[0])
  // The day the keyboard is on (the arrow keys move it), and the one the day panel shows.
  const [selected, setSelected] = useState(currentMonth ? today : `${months[0]}-01`)
  const [direction, setDirection] = useState<1 | -1>(1)
  // The day shown in the popup. It stays while the popup closes, so the closing animation has content.
  const [popup, setPopup] = useState<{ date: string; open: boolean }>()

  // Where the calendar starts on the page (under the college header, whatever its size): from there it stretches to the
  // bottom of the screen. Measured again when the window resizes and once the header's fonts and logo have arrived.
  const fitRef = useRef<HTMLDivElement>(null)
  const [fitHeight, setFitHeight] = useState<number>()
  useLayoutEffect(() => {
    const measure = () => {
      const element = fitRef.current
      if (element)
        setFitHeight(Math.round(window.innerHeight - (element.getBoundingClientRect().top + window.scrollY) - FIT_GAP))
    }
    measure()
    window.addEventListener('resize', measure)
    void document.fonts.ready.then(measure)
    const later = window.setTimeout(measure, 1000)
    return () => {
      window.removeEventListener('resize', measure)
      window.clearTimeout(later)
    }
  }, [])

  const byDate = useMemo(() => entriesByDate(entriesOfMonth(calendar.entries, month), month), [calendar.entries, month])
  const monthIndex = months.indexOf(month)

  /** Opens a month on the given day, or on today if it is this month, otherwise on its 1st. */
  const openMonth = (next: string, day?: string) => {
    if (next !== month) {
      setDirection(next > month ? 1 : -1)
      setMonth(next)
    }
    setSelected(day ?? (next === currentMonth ? today : `${next}-01`))
  }

  // The first and last day of the academic year, as far as the day panel can step.
  const firstDay = `${months[0]}-01`
  const lastDay = daysOf(months[months.length - 1]).at(-1) ?? firstDay

  /** The day panel's previous / next day: into the month before or after too, turning the calendar's page. */
  const stepDay = (step: 1 | -1) => {
    const next = addDays(selected, step)
    if (next < firstDay || next > lastDay) return
    if (next.startsWith(month)) setSelected(next)
    else openMonth(next.slice(0, 7), next)
  }

  /** Moves to a day (the panel follows); a click (or Enter) on it opens the popup where there is no panel. */
  const selectDay = (day: string, open = false) => {
    setSelected(day)
    if (open && !window.matchMedia(PANEL_QUERY).matches) setPopup({ date: day, open: true })
  }

  const downloads = (
    <>
      {calendar.note && (
        <p className="flex items-center gap-2 text-xs text-body">
          <FiInfo aria-hidden className="shrink-0 text-primary" />
          {calendar.note}
        </p>
      )}
      <CalendarDownload calendar={calendar} months={months} month={month} align={hasPanel ? 'start' : 'end'} />
    </>
  )

  return (
    <>
      {/* Measured here, outside BlurFade, whose fade-in moves its content a little. */}
      <div ref={fitRef} style={fitHeight ? ({ '--calendar-fit': `${fitHeight}px` } as CSSProperties) : undefined}>
        <BlurFade inView={false} delay={0.15}>
          {/* The page's title; the month list shows it, but hides it from screen readers. */}
          <h1 className="sr-only">{calendar.year} Academic Calendar</h1>

          {/* The month list, the calendar and the day panel take exactly the rest of the screen (from small tablets
              up), so the page does not scroll to see them; on a very short screen they keep a least height (28rem).
              min-w-0 lets the columns shrink on narrow screens instead of widening the page. */}
          <div className="flex flex-col gap-3 sm:h-(--calendar-fit) sm:min-h-112 lg:flex-row lg:gap-5">
            {/* On desktop a size container: the month list fits itself to the height it is given. */}
            <aside className="min-w-0 lg:w-64 lg:shrink-0 lg:[container-type:size]">
              <CalendarSidebar
                years={years}
                year={year}
                onYearChange={onYearChange}
                months={months}
                activeMonth={month}
                currentMonth={currentMonth}
                onSelect={(next) => openMonth(next)}
              />
            </aside>

            {/* The calendar takes three parts of the room left, the day panel two. */}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-3">
              <CalendarMonth
                month={month}
                byDate={byDate}
                today={today}
                selected={selected}
                markSelected={hasPanel}
                direction={direction}
                canGoBack={monthIndex > 0}
                canGoForward={monthIndex < months.length - 1}
                onSelect={selectDay}
                onStep={(step) => openMonth(months[monthIndex + step])}
                onToday={currentMonth ? () => openMonth(currentMonth, today) : undefined}
              />
            </div>

            {/* Lined up with the calendar's page (under the spiral, above the pad's sheets). */}
            {hasPanel && (
              <section
                aria-label="Selected day"
                className="mt-4 mb-3 flex min-h-0 min-w-72 flex-2 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-lg shadow-heading/10"
              >
                {/* Stays while the day below changes, so the buttons keep their focus. */}
                <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2.5 sm:px-6">
                  <PanelLabel />
                  <div className="flex items-center gap-1.5">
                    <StepButton label="Previous day" disabled={selected <= firstDay} onClick={() => stepDay(-1)}>
                      <FiChevronLeft />
                    </StepButton>
                    <StepButton label="Next day" disabled={selected >= lastDay} onClick={() => stepDay(1)}>
                      <FiChevronRight />
                    </StepButton>
                  </div>
                </div>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={selected}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="min-h-0 flex-1 overflow-y-auto"
                  >
                    <DayDetails date={selected} entries={byDate.get(selected) ?? []} today={today} titleId="day-panel-title" />
                  </motion.div>
                </AnimatePresence>
                <div className="space-y-3 border-t border-line bg-surface/60 px-5 py-4">{downloads}</div>
              </section>
            )}
          </div>

          {/* Without the panel: the note on the left, the PDF downloads on the right (under each other on phones). */}
          {!hasPanel && (
            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:[&>p]:max-w-sm">
              {downloads}
            </div>
          )}
        </BlurFade>
      </div>

      {/* The popup covers the page, so the month cannot change while it is open: its day's entries are this month's. */}
      {popup && (
        <DayDescription
          date={popup.date}
          entries={byDate.get(popup.date) ?? []}
          today={today}
          open={popup.open}
          onClose={() => setPopup((current) => current && { ...current, open: false })}
        />
      )}
    </>
  )
}

function StepButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 cursor-pointer place-items-center rounded-full border border-line bg-white text-heading transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-40"
    >
      {children}
    </button>
  )
}
