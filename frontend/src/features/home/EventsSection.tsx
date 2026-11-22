import { EventCard } from '@/components/cards'
import type { EventCardTone } from '@/components/cards'
import { BlurFade, Section, SectionHeading } from '@/components/ui'
import { cn } from '@/lib'
import type { ListSection } from '@/types/common'
import type { EventItem } from '@/types/home'

/** The frame colours and resting tilts the cards take in turn, so the row looks pinned up by hand. */
const tones: EventCardTone[] = ['dark', 'primary', 'light', 'secondary']
const tilts = ['-rotate-2 lg:-rotate-5', 'rotate-1 lg:mt-8 lg:rotate-3', '-rotate-1 lg:-rotate-2', 'rotate-2 lg:mt-5 lg:rotate-4']

/** Upcoming events as tilted photo cards that swing when the mouse moves across them. */
export function EventsSection({ content }: { content: ListSection<EventItem> }) {
  return (
    <Section id="events" tone="muted">
      <SectionHeading intro={content.intro} />

      <ul className="mx-auto grid max-w-sm gap-10 pt-2 sm:max-w-none sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-5">
        {content.items.map((event, index) => (
          // The card being pointed at comes to the front, over its neighbours.
          <li key={event.id} className={cn('relative hover:z-10 focus-within:z-10', tilts[index % tilts.length])}>
            <BlurFade delay={(index % 4) * 0.1}>
              <EventCard event={event} tone={tones[index % tones.length]} swingInDelay={0.3 + (index % 4) * 0.12} />
            </BlurFade>
          </li>
        ))}
      </ul>
    </Section>
  )
}
