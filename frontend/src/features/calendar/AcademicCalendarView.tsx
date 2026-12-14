import { useMemo, useRef, useState } from 'react'
import { FiInfo } from 'react-icons/fi'
import { BlurFade } from '@/components/ui'
import { usePrefersReducedMotion } from '@/hooks'
import type { AcademicCalendar } from '@/types/calendar'
import { CalendarMonth } from './CalendarMonth'
import { CalendarSidebar } from './CalendarSidebar'
import { DayDescription } from './DayDescription'
import { entriesByDate, entriesOfMonth, monthsFrom, todayIso } from './dates'

/**
 * The academic year's calendar: the months (June to May) on the left, the open month as a calendar on the right, and
 * the selected day's description under it. It opens on the current month with today selected (or on the first month,
 * when today is outside this academic year).
 */
export function AcademicCalendarView({ calendar }: { calendar: AcademicCalendar }) {
  const reducedMotion = usePrefersReducedMotion()
  const [today] = useState(todayIso)
  const months = useMemo(() => monthsFrom(calendar.firstMonth, 12), [calendar.firstMonth])
  const currentMonth = months.find((month) => today.startsWith(month))

  const [month, setMonth] = useState(currentMonth ?? months[0])
  const [selected, setSelected] = useState(currentMonth ? today : `${months[0]}-01`)
  const [direction, setDirection] = useState<1 | -1>(1)

  const calendarRef = useRef<HTMLDivElement>(null)
  const descriptionRef = useRef<HTMLElement>(null)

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

  /** Selects a day; after a click, its description is scrolled into view when it is below the screen (mostly on phones). */
  const selectDay = (day: string, reveal = false) => {
    setSelected(day)
    if (!reveal) return
    requestAnimationFrame(() => {
      const element = descriptionRef.current
      if (!element) return
      const { top } = element.getBoundingClientRect()
      // Lifted to about a third of the way up, so part of the calendar stays in view.
      if (top > window.innerHeight - 96) window.scrollBy({ top: top - window.innerHeight * 0.35, behavior })
    })
  }

  return (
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

          <DayDescription ref={descriptionRef} date={selected} entries={byDate.get(selected) ?? []} today={today} />

          {calendar.note && (
            <p className="flex items-center gap-2 text-xs text-body">
              <FiInfo aria-hidden className="shrink-0 text-primary" />
              {calendar.note}
            </p>
          )}
        </div>
      </div>
    </BlurFade>
  )
}
