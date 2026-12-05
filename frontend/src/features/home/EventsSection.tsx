import { EventCard } from '@/components/cards'
import { BlurFade, Container, ScrollMarquee, SectionHeading } from '@/components/ui'
import { cn } from '@/lib'
import type { ListSection } from '@/types/common'
import type { EventItem } from '@/types/home'

/**
 * Card widths in the marquee: most of a phone screen, about half on tablets, a little over a quarter on big screens.
 * The space between cards is padding on each card's right (see ScrollMarquee).
 */
const cardSlot = 'w-[84vw] pr-5 sm:w-[56vw] md:w-[46vw] md:pr-7 lg:w-[36vw] xl:w-[29vw] 2xl:w-[24vw]'

/**
 * The events (every one the backend returns: the admin decides how long each stays, with its expiry date) as one full-width row of cards that drifts to the left without end (see
 * ScrollMarquee), on a light pastel background. Resting the mouse on a card opens a preview with its details (see
 * EventCard).
 */
export function EventsSection({ content }: { content: ListSection<EventItem> }) {
  const { intro, items } = content

  return (
    <section id="events" className="events-surface relative isolate scroll-mt-24 overflow-x-clip py-12 lg:py-16">
      {/* Faint dots, fading out towards the bottom, and a very large pale word behind the heading. Both are still, so
          the moving row stays smooth. */}
      <div
        aria-hidden
        className="dot-pattern pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-2 -z-10 select-none text-center text-[18vw] leading-none font-extrabold uppercase tracking-tight text-primary/[0.045] lg:text-[13rem]"
      >
        Events
      </span>

      <Container>
        <SectionHeading intro={intro} ruled />
      </Container>

      <BlurFade>
        {/* Padding above and below leaves room for the cards' hover shadow. */}
        <ScrollMarquee itemCount={items.length} className="pt-2 pb-8">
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
