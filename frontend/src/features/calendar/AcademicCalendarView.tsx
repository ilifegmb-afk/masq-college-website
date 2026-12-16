import { useMemo, useRef, useState } from 'react'
import { FiInfo } from 'react-icons/fi'
import { BlurFade } from '@/components/ui'
import { usePrefersReducedMotion } from '@/hooks'
import type { AcademicCalendar } from '@/types/calendar'
import { CalendarDownload } from './CalendarDownload'
import { CalendarMonth } from './CalendarMonth'
import { CalendarSidebar } from './CalendarSidebar'
import { DayDescription } from './DayDescription'
import { entriesByDate, entriesOfMonth, monthsFrom, todayIso } from './dates'

/**
 * The academic year's calendar: the months (June to May) on the left and the open month as a calendar on the right.
 * Clicking a day opens its description in a popup. It opens on the current month (or on the first month, when today is
 * outside this academic year). Under the calendar, the open month or the whole year can be saved as an A4 PDF.
 */
export function AcademicCalendarView({ calendar }: { calendar: AcademicCalendar }) {
  const reducedMotion = usePrefersReducedMotion()
  const [today] = useState(todayIso)
  const months = useMemo(() => monthsFrom(calendar.firstMonth, 12), [calendar.firstMonth])
  const currentMonth = months.find((month) => today.startsWith(month))

  const [month, setMonth] = useState(currentMonth ?? months[0])
  // The day the keyboard is on (the arrow keys move it); Tab reaches the calendar on this day.
  const [selected, setSelected] = useState(currentMonth ? today : `${months[0]}-01`)
  const [direction, setDirection] = useState<1 | -1>(1)
  // The day shown in the popup. It stays while the popup closes, so the closing animation has content.
  const [popup, setPopup] = useState<{ date: string; open: boolean }>()

  const calendarRef = useRef<HTMLDivElement>(null)

  const byDate = useMemo(() => entriesByDate(entriesOfMonth(calendar.entries, month), month), [calendar.entries, month])
  const monthIndex = months.indexOf(month)
  const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth'

  /** Opens a month on the given day, or on today if it is this month, otherwise on its 1st. */
  const openMonth = (next: string, day?: string) => {
    if (next !== month) {
      setDirection(next > month ? 1 : -1)
      setMonth(next)
    }
    setSelected(day ?? (next === currentMonth ? today : `${next}-01`))
  }

  /** From the month list: if the calendar's top has scrolled out of sight, bring it back. */
  const pickMonth = (next: string) => {
    openMonth(next)
    requestAnimationFrame(() => {
      const element = calendarRef.current
      if (element && element.getBoundingClientRect().top < 0) element.scrollIntoView({ block: 'start', behavior })
    })
  }

  /** Moves to a day; a click (or Enter) on it also opens its description. */
  const selectDay = (day: string, open = false) => {
    setSelected(day)
    if (open) setPopup({ date: day, open: true })
  }

  return (
    <>
      <BlurFade inView={false} delay={0.15}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
          {/* min-w-0 lets the columns shrink on narrow screens instead of widening the page. */}
          <aside className="min-w-0">
            <CalendarSidebar
              year={calendar.year}
              months={months}
              activeMonth={month}
              currentMonth={currentMonth}
              onSelect={pickMonth}
            />
          </aside>

          <div ref={calendarRef} className="min-w-0 scroll-mt-20 space-y-6">
            <CalendarMonth
              month={month}
              byDate={byDate}
              today={today}
              selected={selected}
              direction={direction}
              canGoBack={monthIndex > 0}
              canGoForward={monthIndex < months.length - 1}
              onSelect={selectDay}
              onStep={(step) => openMonth(months[monthIndex + step])}
              onToday={currentMonth ? () => openMonth(currentMonth, today) : undefined}
            />

            {/* The note on the left, the PDF downloads on the right (under each other on phones). */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              {calendar.note && (
                <p className="flex items-center gap-2 text-xs text-body sm:max-w-sm sm:pt-0.5">
                  <FiInfo aria-hidden className="shrink-0 text-primary" />
                  {calendar.note}
                </p>
              )}
              <div className="sm:ml-auto">
                <CalendarDownload calendar={calendar} months={months} month={month} />
              </div>
            </div>
          </div>
        </div>
      </BlurFade>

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
