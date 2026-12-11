import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { EventCard } from '@/components/cards'
import { BlurFade, Container, ScrollMarquee, SectionHeading, WatchLinks } from '@/components/ui'
import { usePrefersReducedMotion } from '@/hooks'
import { cn, daysUntil, easeSmooth } from '@/lib'
import type { ListSection } from '@/types/common'
import type { EventItem } from '@/types/home'

/**
 * Card widths in the marquee: most of a phone screen, about half on tablets, a quarter or less on big screens.
 * The space between cards is padding on each card's right (see ScrollMarquee).
 */
const cardSlot = 'w-[78vw] pr-5 sm:w-[50vw] md:w-[40vw] md:pr-7 lg:w-[32vw] xl:w-[26vw] 2xl:w-[22vw]'

const filters = [
  { id: 'all', label: 'All', matches: () => true },
  { id: 'upcoming', label: 'Upcoming', matches: (days: number) => days >= 0 },
  { id: 'completed', label: 'Completed', matches: (days: number) => days < 0 },
]

/**
 * The events (every one the backend returns: the admin decides how long each stays, with its expiry date) as one full-width row of cards that drifts to the left without end (see
 * ScrollMarquee), on a light pastel background. Resting the mouse on a card opens a preview with its details (see
 * EventCard). Beside the title, Live and Videos open the Videos page (WatchLinks, as on the Events page); the buttons
 * beside "All events" show every event (the default), or only the upcoming or completed ones.
 */
export function EventsSection({ content }: { content: ListSection<EventItem> }) {
  const { intro, items } = content
  const [filterId, setFilterId] = useState('all')
  const still = usePrefersReducedMotion()
  const filter = filters.find((item) => item.id === filterId) ?? filters[0]
  const shown = items.filter((event) => filter.matches(daysUntil(event.date)))

  const buttons = (
    <div role="group" aria-label="Filter events" className="flex flex-wrap gap-2">
      {filters.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={filterId === id}
          onClick={() => setFilterId(id)}
          className={cn(
            'rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
            filterId === id
              ? 'border-transparent bg-linear-to-r from-primary to-secondary bg-origin-border text-white'
              : 'border-primary/30 bg-transparent text-heading hover:border-primary hover:text-primary',
          )}
        >
          {label}
        </button>
      ))}
    </div>
  )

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
        <SectionHeading intro={intro} ruled titleAside={<WatchLinks />} controls={buttons} />
      </Container>

      <BlurFade>
        {/* On a change of filter the old cards fade out, then the new ones rise into place. Whole `transform` strings,
            so the browser runs the move (not JavaScript on every frame, next to the moving row); `none` once in place,
            so the card popups are positioned against the window, not this box. With reduced motion: fades only. */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={filterId}
            initial={{ opacity: 0, transform: still ? 'none' : 'translateY(24px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)', transitionEnd: { transform: 'none' } }}
            exit={{ opacity: 0, transform: still ? 'none' : 'translateY(-12px)', transition: { duration: 0.2 } }}
            transition={{ duration: 0.35, ease: easeSmooth }}
          >
            {/* Padding above and below leaves room for the cards' hover shadow. */}
            {shown.length > 0 ? (
              <ScrollMarquee itemCount={shown.length} className="pt-2 pb-8">
                {(copy) =>
                  shown.map((event) => (
                    // Only the first copy is for screen readers and the keyboard; the rest repeat it for the loop.
                    <li key={`${copy}-${event.id}`} aria-hidden={copy > 0 || undefined} className={cn('shrink-0', cardSlot)}>
                      <EventCard event={event} skipFocus={copy > 0} />
                    </li>
                  ))
                }
              </ScrollMarquee>
            ) : (
              <p className="pt-2 pb-8 text-center">No {filter.id === 'all' ? '' : `${filter.label.toLowerCase()} `}events right now.</p>
            )}
          </motion.div>
        </AnimatePresence>
      </BlurFade>
    </section>
  )
}
