import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { AnimatePresence } from 'motion/react'
import { FiMapPin } from 'react-icons/fi'
import { AppLink } from '@/components/ui'
import { useFormatters } from '@/hooks'
import { cn } from '@/lib'
import type { EventItem } from '@/types/home'
import { EventPreview } from './EventPreview'

/** How long the mouse must rest on a card before the preview with the event's details opens. */
const PREVIEW_DELAY_MS = 1000
/** Moving the mouse further than this (in pixels) while waiting starts the wait again: it has not rested yet. */
const REST_TOLERANCE_PX = 6

interface EventCardProps {
  event: EventItem
  /** Leaves the card out of the keyboard's Tab order, e.g. for the repeated copies in the events marquee. */
  skipFocus?: boolean
  className?: string
}

/**
 * An upcoming event, kept minimal: the photo with the date in a badge on its corner, then the title and place.
 * Holding the mouse still on it for a second opens a preview beside it with the details (see EventPreview).
 * On hover its shadow deepens and the photo zooms a little. The card itself does not move: lifting it would move it
 * out from under a pointer near its edge, which would close and reopen the preview over and over.
 */
export function EventCard({ event, skipFocus = false, className }: EventCardProps) {
  const { dateParts } = useFormatters()
  const { day, month } = dateParts(event.date)

  // The preview opens where the card is at that moment (its row stops moving while the pointer is on it).
  const [anchor, setAnchor] = useState<DOMRect | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const closePreview = useCallback(() => {
    window.clearTimeout(timer.current)
    setAnchor(null)
  }, [])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Where the mouse was when the current wait started.
  const restPoint = useRef<{ x: number; y: number } | null>(null)

  // The wait only starts when the mouse actually moves over the card, not when a drifting card slides under a
  // pointer that is standing still, and it starts again whenever the mouse moves on before the second is up.
  const waitForRest = (event: PointerEvent<HTMLAnchorElement>) => {
    // Mouse only: on touch screens there is no hover, and a tap opens the event anyway.
    if (event.pointerType !== 'mouse' || anchor) return
    const start = restPoint.current
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) <= REST_TOLERANCE_PX) return
    restPoint.current = { x: event.clientX, y: event.clientY }
    const card = event.currentTarget
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setAnchor(card.getBoundingClientRect()), PREVIEW_DELAY_MS)
  }
  const stopWaiting = () => {
    restPoint.current = null
    closePreview()
  }

  return (
    <>
      <AppLink
        href={event.href}
        draggable={false}
        tabIndex={skipFocus ? -1 : undefined}
        // Links to other websites (e.g. the event's PDF brochure on the admin server) open in a new tab.
        {...(/^https?:/.test(event.href) && { target: '_blank', rel: 'noopener noreferrer' })}
        onPointerMove={waitForRest}
        onPointerLeave={stopWaiting}
        onPointerDown={stopWaiting}
        className={cn(
          'group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white shadow-sm transition-shadow duration-500 ease-smooth hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary',
          className,
        )}
      >
        {/* Event photos are often posters full of text, so the whole image is shown (never cropped) on a soft brand
            tint. (A blurred copy of the poster behind it looked nice but made the moving row stutter: blurs are
            costly to draw as each card scrolls into view.) */}
        <div className="relative aspect-4/3 overflow-hidden bg-linear-to-br from-primary/10 via-surface to-secondary/10">
          <img
            src={event.imageUrl}
            alt=""
            loading="lazy"
            draggable={false}
            className="relative h-full w-full object-contain transition-transform duration-700 ease-smooth group-hover:scale-105"
          />
          <time
            dateTime={event.date}
            className="absolute left-3 top-3 flex flex-col items-center rounded-md bg-white/95 px-3.5 py-2 leading-none text-heading shadow-md"
          >
            <span className="text-2xl font-bold">{day}</span>
            <span className="mt-1 text-[0.7rem] font-semibold uppercase tracking-wider text-primary">{month}</span>
          </time>
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug transition-colors group-hover:text-primary sm:text-lg">
            {event.title}
          </h3>
          <p className="mt-auto flex items-center gap-1.5 pt-2 text-xs font-medium text-body">
            <FiMapPin aria-hidden className="shrink-0 text-secondary" />
            {event.location}
          </p>
        </div>
      </AppLink>

      <AnimatePresence>
        {anchor && <EventPreview event={event} anchor={anchor} onClose={closePreview} />}
      </AnimatePresence>
    </>
  )
}
