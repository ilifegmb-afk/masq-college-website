import { useParams } from 'react-router'
import { BlurFade, Container, FullPageMessage } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { EventBanner, EventDescription, EventEligibility, EventGallery } from '@/features/events'
import { useDocumentTitle, useEvent } from '@/hooks'
import { NotFoundPage } from './NotFoundPage'

/**
 * /events/:id - one event (GET /api/events/:id): a band in the brand gradient behind the top with the event banner
 * half over it (as on a department page), then the description with the event's details and, beside it on desktop,
 * the eligibility; then the photos from the event in a gallery that runs sideways as the page scrolls.
 */
export function EventPage() {
  const { id = '' } = useParams()
  const { institute } = useSite()
  const { data: event, error, loading } = useEvent(id)

  useDocumentTitle(event ? `${event.title} | ${institute.name}` : undefined)

  if (loading) return <FullPageMessage fill="section" title="Loading..." />
  if (error) {
    return <FullPageMessage fill="section" title="Something went wrong" description="We could not load this event. Please try again." />
  }
  if (!event) return <NotFoundPage />

  const photos = (event.gallery ?? []).map((url, index) => ({ url, alt: `${event.title}: photo ${index + 1}` }))

  return (
    <div className="relative isolate pt-10 pb-12 lg:pt-20 lg:pb-16">
      <div aria-hidden className="dept-band absolute inset-x-0 top-0 -z-10 h-56 lg:h-72" />

      <Container>
        <EventBanner event={event} />
        <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          <BlurFade>
            <EventDescription event={event} />
          </BlurFade>
          <BlurFade delay={0.1} className="lg:border-l lg:border-line lg:pl-10">
            <EventEligibility event={event} />
          </BlurFade>
        </div>
      </Container>

      {photos.length > 0 && (
        <div className="mt-8 lg:mt-10">
          <EventGallery photos={photos} />
        </div>
      )}
    </div>
  )
}
