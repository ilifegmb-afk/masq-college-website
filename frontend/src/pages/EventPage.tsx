import { FiArrowLeft } from 'react-icons/fi'
import { useParams } from 'react-router'
import { AppLink, BlurFade, Container, FullPageMessage } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { EventBanner, EventDescription, EventGallery, EventVideo, OtherEvents } from '@/features/events'
import { useDocumentTitle, useEvent } from '@/hooks'
import { NotFoundPage } from './NotFoundPage'

/**
 * /events/:id - one event (GET /api/events/:id): a band in the brand gradient behind the top with an "All Events"
 * back button and the event banner half over it (as on a department page), then the main image and the description
 * and, beside them on desktop, a feed of the other events; then the photos from the event in a gallery that runs
 * sideways as the page scrolls.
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
    <div className="relative isolate pt-5 pb-12 lg:pt-10 lg:pb-16">
      <div aria-hidden className="dept-band absolute inset-x-0 top-0 -z-10 h-56 lg:h-72" />

      <Container>
        {/* Back to the Events page, above the banner's left edge; a pill like the Live and Videos links (WatchLinks). */}
        <AppLink
          href="/events"
          className="group mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-white/80 py-1 pr-4 pl-1 text-sm font-semibold text-heading shadow-sm backdrop-blur transition-colors duration-300 hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:mb-5"
        >
          <span className="grid size-7 place-items-center rounded-full bg-linear-to-br from-primary to-secondary text-white shadow-sm shadow-primary/30">
            <FiArrowLeft aria-hidden className="transition-transform duration-300 group-hover:-translate-x-0.5 motion-reduce:transition-none" />
          </span>
          All Events
        </AppLink>
        <EventBanner event={event} />
        <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          <BlurFade className="space-y-8">
            <EventVideo event={event} />
            <EventDescription event={event} />
          </BlurFade>
          <BlurFade delay={0.1} className="lg:border-l lg:border-line lg:pl-10">
            <OtherEvents currentId={event.id} />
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
