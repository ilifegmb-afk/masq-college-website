import { PageHeader, Section } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { EventDirectory } from '@/features/events'
import { useDocumentTitle, useVideos } from '@/hooks'

/**
 * /events - every event, upcoming and past, on the home page's event cards, with a filter panel (category, academic
 * year, date, department), search and sort. The events are the ones already loaded for the home page
 * (GET /api/events), which the home page shows too.
 */
export function EventsPage() {
  const { home, institute } = useSite()
  const { data: videos } = useVideos()
  useDocumentTitle(`Events | ${institute.name}`)

  return (
    <>
      <PageHeader title="Events" trail={[]} current="Events" imageUrl="/images/events/cultural-fest.jpg" />
      <Section>
        <EventDirectory events={home.events.items} videos={videos ?? []} />
      </Section>
    </>
  )
}
