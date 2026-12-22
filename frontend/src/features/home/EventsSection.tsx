import { useState } from 'react'
import { FiPause, FiPlay } from 'react-icons/fi'
import { AnimatePresence, motion } from 'motion/react'
import { EventCard } from '@/components/cards'
import { BlurFade, Container, ScrollMarquee, SectionHeading, WatchLinks } from '@/components/ui'
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks'
import { cn, daysUntil, easeSmooth, pillSpring } from '@/lib'
import type { ListSection } from '@/types/common'
import type { EventItem } from '@/types/home'
import { EventsSlider } from './EventsSlider'

/**
 * Card widths in the marquee: most of a phone screen (phones only get the marquee with reduced motion, see
 * EventsSection), under half on tablets, about a fifth on big screens. The space between cards is padding on each card's right (see
 * ScrollMarquee).
 */
const cardSlot = 'w-[86vw] pr-4 sm:w-[44vw] sm:pr-4 md:w-[34vw] md:pr-6 lg:w-[27vw] xl:w-[22vw] 2xl:w-[19vw]'

/** The row's pace: each card takes this many seconds to move its own width along, however many events there are. */
const SECONDS_PER_CARD = 9
/** Scrolling the page speeds the row up by at most this much (a flick on a phone would otherwise send it racing). */
const MAX_SCROLL_BOOST = 2

const filters = [
  { id: 'all', label: 'All', matches: () => true },
  { id: 'upcoming', label: 'Upcoming', matches: (days: number) => days >= 0 },
  { id: 'completed', label: 'Completed', matches: (days: number) => days < 0 },
]

/**
 * The events (every one the backend returns: the admin decides how long each stays, with its expiry date) as one full-width row of cards that drifts to the left without end (see
 * ScrollMarquee), on a light pastel background. Resting the mouse on a card opens a preview with its details (see
 * EventCard). Beside the title, Live and Videos open the Videos page (WatchLinks, as on the Events page); the buttons
 * beside "All events" show every event (the default), or only the upcoming or completed ones. The round button after
 * them pauses and restarts the row; on touch screens a finger can also drag it sideways.
 *
 * Phones show one event at a time instead, each holding for a few seconds before the next one comes (see EventsSlider); "All events" sits at the right end of the title's row (as on tablets), and
 * the filters are one full-width switch under the line, with the pause button at its end.
 */
export function EventsSection({ content }: { content: ListSection<EventItem> }) {
  const { intro, items } = content
  const [filterId, setFilterId] = useState('all')
  const [paused, setPaused] = useState(false)
  const still = usePrefersReducedMotion()
  const phone = useMediaQuery('(max-width: 639px)')
  const filter = filters.find((item) => item.id === filterId) ?? filters[0]
  const shown = items.filter((event) => filter.matches(daysUntil(event.date)))

  // With reduced motion the row stands still (and scrolls by hand), so there is nothing to pause.
  const pauseButton = !still && shown.length > 0 && (
    <button
      type="button"
      onClick={() => setPaused((value) => !value)}
      aria-label={paused ? 'Play the events row' : 'Pause the events row'}
      title={paused ? 'Play' : 'Pause'}
      className="grid size-9 shrink-0 place-items-center rounded-full border border-primary/30 bg-white/60 text-heading transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary max-sm:size-10 max-sm:border-transparent max-sm:bg-white max-sm:shadow-sm max-sm:ring-1 max-sm:ring-primary/15"
    >
      {paused ? <FiPlay aria-hidden className="ml-0.5 size-4" /> : <FiPause aria-hidden className="size-4" />}
    </button>
  )

  const buttons = (
    <div className="flex flex-wrap items-center gap-3">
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
      {pauseButton}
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
        {/* Phones: a smaller title. */}
        <SectionHeading
          intro={intro}
          ruled
          titleAside={<WatchLinks />}
          controls={phone ? undefined : buttons}
          className="max-sm:mb-5 max-sm:[&_h2]:text-2xl"
        />
        {phone && (
          <BlurFade delay={0.2} className="mb-4 flex items-center gap-2.5">
            <FilterSwitch value={filterId} onChange={setFilterId} />
            {pauseButton}
          </BlurFade>
        )}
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
            {shown.length > 0 && phone && !still ? (
              <EventsSlider events={shown} paused={paused} />
            ) : shown.length > 0 ? (
              <ScrollMarquee
                itemCount={shown.length}
                secondsPerItem={SECONDS_PER_CARD}
                maxBoost={MAX_SCROLL_BOOST}
                paused={paused}
                className="pt-2 pb-8"
              >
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

/**
 * Phones: the three filters as one switch filling the row, the chosen one on a gradient pill that slides across to
 * the next choice.
 */
function FilterSwitch({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <div role="group" aria-label="Filter events" className="isolate grid flex-1 grid-cols-3 rounded-full bg-white p-1 shadow-sm ring-1 ring-primary/15">
      {filters.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={cn(
            'relative rounded-full py-1.5 text-sm font-medium transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
            value === id ? 'text-white' : 'text-heading',
          )}
        >
          {value === id && (
            <motion.span
              layoutId="events-filter-pill"
              transition={pillSpring}
              aria-hidden
              className="absolute inset-0 z-1 rounded-full bg-linear-to-r from-primary to-secondary shadow-md"
            />
          )}
          <span className="relative z-2">{label}</span>
        </button>
      ))}
    </div>
  )
}
