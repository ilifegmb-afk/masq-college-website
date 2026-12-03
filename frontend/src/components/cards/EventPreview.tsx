import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { IconType } from 'react-icons'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { FiArrowUpRight, FiCalendar, FiClock, FiMapPin } from 'react-icons/fi'
import { useFormatters } from '@/hooks'
import { chipColour, cn, countdown, daysUntil, easeSmooth } from '@/lib'
import type { EventItem } from '@/types/home'

/** Width of the preview in pixels (w-96). */
const CARD_WIDTH = 384
/** Gap between the event card and the preview (room for the pointer arrow), and the closest it may come to the edges. */
const GAP = 18
const EDGE = 8

type Side = 'left' | 'right'

// The preview slides out from the side facing the card, all in one piece. (Building it up part by part showed a
// half-empty white box first, and scaling it made the text shimmer.)
const card: Variants = {
  hidden: (side: Side) => ({ opacity: 0, x: side === 'right' ? -8 : 8 }),
  shown: { opacity: 1, x: 0, transition: { duration: 0.2, ease: easeSmooth } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
}

interface EventPreviewProps {
  event: EventItem
  /** Where the hovered event card is on screen. */
  anchor: DOMRect
  /** The hovered card itself, to tell scrolls that move it from scrolls elsewhere on the page. */
  source: Node
  /** Called when the page scrolls, since the preview is fixed to the window and would drift away from its card. */
  onClose: () => void
}

/**
 * The details of an event in a card beside the hovered event card, with a small arrow pointing at it: the
 * poster, a status line ("Upcoming event · In 5 days", or "Recent event" once the date has passed), the title, the date, time and venue as labelled rows, a short
 * description, the tags, and a footer naming what clicking the card opens. EventCard shows it after the mouse has
 * rested on the card for a second. It is drawn over the page (a portal), and the pointer passes through it.
 */
export function EventPreview({ event, anchor, source, onClose }: EventPreviewProps) {
  const { date } = useFormatters()

  useEffect(() => {
    // Only a scroll of the page, or of a box around the card, moves the card. Boxes that scroll on their own elsewhere
    // (such as auto-scrolling lists) must not close the preview.
    const closeIfMoved = ({ target }: Event) => {
      if (target instanceof Node && target.contains(source)) onClose()
    }
    window.addEventListener('scroll', closeIfMoved, { capture: true, passive: true })
    return () => window.removeEventListener('scroll', closeIfMoved, { capture: true })
  }, [source, onClose])

  // The preview's height depends on the event's text, so it is measured before it is first drawn.
  const box = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(0)
  useLayoutEffect(() => setHeight(box.current?.offsetHeight ?? 0), [])

  // Beside the card: on the right if there is room, otherwise on the left. Lined up with the card's top, but kept
  // inside the window; the arrow stays level with the upper part of the card.
  const side: Side = anchor.right + GAP + CARD_WIDTH + EDGE <= window.innerWidth ? 'right' : 'left'
  const left = side === 'right' ? anchor.right + GAP : Math.max(EDGE, anchor.left - GAP - CARD_WIDTH)
  const top = Math.max(EDGE, Math.min(anchor.top, window.innerHeight - EDGE - height))
  const arrowTop = Math.min(Math.max(anchor.top + 48 - top, 20), Math.max(20, height - 40))

  const days = daysUntil(event.date)
  const soon = countdown(days)
  const opensDocument = /\.pdf($|\?)/i.test(event.href)
  const details: { icon: IconType; label: string; value: string; dateTime?: string }[] = [
    { icon: FiCalendar, label: 'Date', value: date(event.date), dateTime: event.date },
    ...(event.time ? [{ icon: FiClock, label: 'Time', value: event.time }] : []),
    { icon: FiMapPin, label: 'Venue', value: event.location },
  ]

  return createPortal(
    <motion.div
      ref={box}
      role="tooltip"
      custom={side}
      variants={card}
      initial="hidden"
      animate="shown"
      exit="exit"
      style={{ left, top }}
      className="pointer-events-none fixed z-[60] w-96 rounded-xl bg-white shadow-[0_24px_60px_-12px_rgb(25_35_53/0.35)] ring-1 ring-heading/10"
    >
      {/* The arrow pointing at the event card. */}
      <span
        aria-hidden
        style={{ top: arrowTop }}
        className={cn(
          'absolute h-3.5 w-3.5 rotate-45 bg-white ring-1 ring-heading/10',
          side === 'right' ? '-left-[7px] [clip-path:polygon(0_0,0_100%,100%_100%)]' : '-right-[7px] [clip-path:polygon(0_0,100%_0,100%_100%)]',
        )}
      />

      {/* The poster filling the frame, with a soft shade at the bottom. */}
      <div className="relative aspect-video overflow-hidden rounded-t-xl bg-linear-to-br from-primary/10 via-surface to-secondary/15">
        <img src={event.imageUrl} alt="" className="h-full w-full object-cover" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-heading/25 to-transparent" />
      </div>

      <div className="px-5 pb-4 pt-4">
        <p
          className="flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-primary"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-primary/60 motion-reduce:animate-none" />
            <span className="relative h-2 w-2 rounded-full bg-primary" />
          </span>
          {days < 0 ? 'Recent event' : 'Upcoming event'}
          {soon && (
            <>
              <span aria-hidden className="text-body/40">
                ·
              </span>
              <span className="text-secondary">{soon}</span>
            </>
          )}
        </p>

        <p className="mt-2 line-clamp-2 text-lg font-semibold leading-snug text-heading">
          {event.title}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-line py-4">
          {details.map(({ icon: Icon, label, value, dateTime }) => (
            <div key={label} className={cn('flex items-start gap-2.5', label === 'Venue' && 'col-span-2')}>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-primary/8 text-primary">
                <Icon aria-hidden className="text-sm" />
              </span>
              <div className="min-w-0">
                <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-body/70">{label}</dt>
                <dd className="truncate text-sm font-medium text-heading">
                  {dateTime ? <time dateTime={dateTime}>{value}</time> : value}
                </dd>
              </div>
            </div>
          ))}
        </dl>

        {event.description && (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed">
            {event.description}
          </p>
        )}

        {event.tags && event.tags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {event.tags.map((tag) => (
              <li key={tag} className={cn('rounded px-2 py-0.5 text-[0.7rem] font-semibold ring-1 ring-inset', chipColour(tag))}>
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* What clicking the card opens. */}
      <div
        className="flex items-center justify-between rounded-b-xl border-t border-line bg-surface px-5 py-3 text-sm"
      >
        <span className="font-semibold text-primary">{opensDocument ? 'View brochure' : 'View details'}</span>
        <span className="flex items-center gap-1.5 text-xs font-medium text-body">
          {opensDocument ? 'PDF · opens in a new tab' : 'Click the card'}
          <FiArrowUpRight aria-hidden className="text-primary" />
        </span>
      </div>
    </motion.div>,
    document.body,
  )
}
