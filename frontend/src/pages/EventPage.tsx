import { useParams } from 'react-router'
import { DetailGallery, DetailPage } from '@/components/detail'
import { FullPageMessage } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { EventBanner, EventDescription, EventVideo, OtherEvents } from '@/features/events'
import { useDocumentTitle, useEvent } from '@/hooks'
import { NotFoundPage } from './NotFoundPage'

/**
 * /events/:id - one event (GET /api/events/:id), in the detail page frame (see DetailPage, shared with an alumni
 * chapter's page): an "All Events" back button and the event banner, then the video and the description and, beside
 * them on desktop, a feed of the other events; then the photos from the event in a gallery that runs sideways as the
 * page scrolls. On smaller screens the other events come last, after the gallery.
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
    <DetailPage
      back={{ href: '/events', label: 'All Events' }}
      banner={<EventBanner event={event} />}
      aside={<OtherEvents currentId={event.id} />}
      gallery={photos.length > 0 && <DetailGallery photos={photos} eyebrow="Moments from the event" title="Event Gallery" />}
    >
      <EventVideo event={event} />
      <EventDescription event={event} />
    </DetailPage>
  )
}
