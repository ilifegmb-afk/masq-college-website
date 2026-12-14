import { PageHeader, Section } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { AcademicCalendarView } from '@/features/calendar'
import { useAcademicCalendar, useDocumentTitle } from '@/hooks'

// Header photo: free Unsplash image (Unsplash License), public/images/library/.

/** /academics/calendar - the academic year's holidays, exams, meetings and events, month by month. */
export function AcademicCalendarPage() {
  const { institute } = useSite()
  const { data: calendar, error, loading } = useAcademicCalendar()

  useDocumentTitle(calendar ? `${calendar.year} Academic Calendar | ${institute.name}` : undefined)

  return (
    <>
      <PageHeader
        title="Academic Calendar"
        trail={['About']}
        current="Academic Calendar"
        imageUrl="/images/library/reading.jpg"
      />
      <Section>
        {loading && <p>Loading...</p>}
        {error && <p>We could not load the academic calendar. Please try again.</p>}
        {calendar && <AcademicCalendarView calendar={calendar} />}
      </Section>
    </>
  )
}
