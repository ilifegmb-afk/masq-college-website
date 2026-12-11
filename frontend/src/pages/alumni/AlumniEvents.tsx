import { EventCard } from '@/components/cards'
import { BlurFade, Container, SectionHeading } from '@/components/ui'
import { daysUntil } from '@/lib'
import type { EventItem } from '@/types/home'

/** The most event cards shown here (one row on wide screens); the rest are on the Events page. */
const MAX_EVENTS = 4

/** An event for alumni: its category or one of its tags is "Alumni". */
const isAlumniEvent = (event: EventItem) =>
  [event.category, ...(event.tags ?? [])].some((label) => label?.toLowerCase() === 'alumni')

const isUpcoming = (event: EventItem) => event.isLive === true || daysUntil(event.date) >= 0

interface AlumniEventsProps {
  /** Every college event; only the alumni ones are shown. */
  events: EventItem[]
  description: string
}

/**
 * Alumni events on the same cards as the home page and the Events page (EventCard, with its hover preview): the
 * upcoming ones first, soonest first, then the completed ones, latest first.
 */
export function AlumniEvents({ events, description }: AlumniEventsProps) {
  const alumniEvents = events.filter(isAlumniEvent)
  const upcoming = alumniEvents.filter(isUpcoming).sort((a, b) => a.date.localeCompare(b.date))
  const completed = alumniEvents.filter((event) => !isUpcoming(event)).sort((a, b) => b.date.localeCompare(a.date))
  const shown = [...upcoming, ...completed].slice(0, MAX_EVENTS)

  return (
    <section id="events" className="events-surface relative isolate scroll-mt-20 py-16 lg:py-24">
      <div aria-hidden className="dot-pattern absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      <Container>
        <SectionHeading
          intro={{ title: 'Alumni Events', highlight: 'Events', description, action: { label: 'All college events', href: '/events' } }}
        />

        {shown.length > 0 ? (
          <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {shown.map((event, index) => (
              <li key={event.id}>
                <BlurFade delay={index * 0.08} className="h-full">
                  <EventCard event={event} />
                </BlurFade>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center">There are no alumni events right now. Register below to hear about the next one.</p>
        )}
      </Container>
    </section>
  )
}
