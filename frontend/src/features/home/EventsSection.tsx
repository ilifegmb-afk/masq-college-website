import { EventCard } from '@/components/cards'
import { BlurFade, Container, ScrollMarquee, SectionHeading } from '@/components/ui'
import { cn } from '@/lib'
import type { ListSection } from '@/types/common'
import type { EventItem } from '@/types/home'

/**
 * Card widths, after the FLST marquee: most of a phone screen, about a third on tablets, a fifth on big screens.
 * The space between cards is padding on each card's right (see ScrollMarquee).
 */
const cardSlot = 'w-[78vw] pr-6 sm:w-[45vw] md:w-[35vw] md:pr-10 xl:w-[24vw] 2xl:w-[20vw]'

/**
 * Upcoming events as one full-width row of cards that drifts to the left without end (see ScrollMarquee). Resting
 * the mouse on a card opens a preview with its details (see EventCard).
 */
export function EventsSection({ content }: { content: ListSection<EventItem> }) {
  const { intro, items } = content

  return (
    <section id="events" className="scroll-mt-24 overflow-x-clip bg-surface py-12 lg:py-16">
      <Container>
        <SectionHeading intro={intro} />
      </Container>

      <BlurFade>
        {/* Padding above and below leaves room for the cards' hover shadow. */}
        <ScrollMarquee itemCount={items.length} className="py-2">
          {(copy) =>
            items.map((event) => (
              // Only the first copy is for screen readers and the keyboard; the rest repeat it for the loop.
              <li key={`${copy}-${event.id}`} aria-hidden={copy > 0 || undefined} className={cn('shrink-0', cardSlot)}>
                <EventCard event={event} skipFocus={copy > 0} />
              </li>
            ))
          }
        </ScrollMarquee>
      </BlurFade>
    </section>
  )
}
