import { useState } from 'react'
import { Container } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { AcademicCalendarView, currentAcademicYear, todayIso } from '@/features/calendar'
import { useAcademicCalendar, useAcademicYears, useDocumentTitle } from '@/hooks'
import type { AcademicCalendar } from '@/types/calendar'

/**
 * /academics/calendar - the academic year's holidays, exams, meetings and events, month by month. No page header or
 * breadcrumb: under the college header the calendar is the page, filling the rest of the screen, 1440px wide at most.
 * It opens on the current academic year; the visitor can switch to another year that has a calendar.
 */
export function AcademicCalendarPage() {
  const { institute } = useSite()
  const years = useAcademicYears()
  const [chosenYear, setChosenYear] = useState<string>()
  const year = chosenYear ?? (years.data ? currentAcademicYear(years.data, todayIso())?.year : undefined)
  const { data: calendar, error, loading } = useAcademicCalendar(year)

  // While another year loads, the year before stays on screen (so the page does not collapse to "Loading..." and back).
  const [shown, setShown] = useState<AcademicCalendar | null>(null)
  if (calendar && calendar !== shown) setShown(calendar)
  const visible = calendar ?? shown

  useDocumentTitle(visible ? `${visible.year} Academic Calendar | ${institute.name}` : undefined)

  const failed = years.error ?? error
  const noCalendar = !years.loading && !loading && !failed && !visible

  return (
    <section className="pt-3 pb-8 sm:pt-4 lg:pb-12">
      <Container wide>
        {!visible && !failed && !noCalendar && <p className="py-12">Loading...</p>}
        {failed && !visible && <p className="py-12">We could not load the academic calendar. Please try again.</p>}
        {noCalendar && <p className="py-12">The academic calendar has not been published yet.</p>}
        {visible && years.data && year && (
          <AcademicCalendarView
            key={visible.year}
            calendar={visible}
            years={years.data}
            year={year}
            onYearChange={setChosenYear}
          />
        )}
      </Container>
    </section>
  )
}
