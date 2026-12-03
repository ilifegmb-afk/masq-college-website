import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { AnimatePresence } from 'motion/react'
import { AppLink } from '@/components/ui'
import { useFormatters } from '@/hooks'
import { chipColour, cn, countdown, daysUntil } from '@/lib'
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
 * An upcoming event as a wide card: the photo filling a framed window, with a countdown on it; a small
 * tear-off calendar hanging over the photo's lower edge with the date; then the title with its tags as
 * coloured chips.
 * Holding the mouse still on it for a second opens a preview beside it with the details (see EventPreview).
 * On hover its edge turns blue to violet, the photo zooms with a sweep of light and the calendar tips over a little.
 * The card itself does not move: lifting it would move it out from under a pointer near its edge, which would close
 * and reopen the preview over and over.
 */
export function EventCard({ event, skipFocus = false, className }: EventCardProps) {
  const { dateParts } = useFormatters()
  const { day, month } = dateParts(event.date)
  const soon = countdown(daysUntil(event.date))
  const opensDocument = /\.pdf($|\?)/i.test(event.href)

  // The preview opens where the card is at that moment (its row stops moving while the pointer is on it).
  const [anchor, setAnchor] = useState<{ rect: DOMRect; source: Node } | null>(null)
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
    timer.current = window.setTimeout(() => setAnchor({ rect: card.getBoundingClientRect(), source: card }), PREVIEW_DELAY_MS)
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
          // The 1.5px padding is the card's edge: grey at rest, with the brand gradient fading in over it on hover.
          'group relative isolate flex h-full flex-col rounded-xl bg-line p-[1.5px] shadow-[0_10px_30px_-18px_rgb(47_87_239/0.35)] transition-shadow duration-500 ease-smooth hover:shadow-[0_22px_40px_-18px_rgb(47_87_239/0.5)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary',
          className,
        )}
      >
        <span
          aria-hidden
          className="absolute inset-0 -z-10 rounded-xl bg-linear-to-br from-primary to-secondary opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />

        <div className="flex flex-1 flex-col rounded-[10.5px] bg-white p-2">
          <div className="relative aspect-video overflow-hidden rounded-lg bg-surface">
            <img
              src={event.imageUrl}
              alt=""
              loading="lazy"
              draggable={false}
              className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-110"
            />
            {/* A band of light that crosses the photo once on hover. */}
            <span
              aria-hidden
              className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-white/35 to-transparent group-hover:left-[130%] group-hover:transition-[left] group-hover:duration-1000 motion-reduce:hidden"
            />
            {opensDocument && <span className="sr-only">View brochure (PDF)</span>}
            {soon && (
              <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-[0.7rem] font-semibold text-heading shadow-md">
                <span aria-hidden className="relative flex h-2 w-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-primary/60 motion-reduce:animate-none" />
                  <span className="relative h-2 w-2 rounded-full bg-primary" />
                </span>
                {soon}
              </span>
            )}
          </div>

          {/* The tear-off calendar: the month on a gradient strip with two binder rings, the day below. */}
          <div className="flex flex-1 items-start gap-3 px-1 pb-1">
            <time
              dateTime={event.date}
              className="relative z-10 -mt-5 ml-2 flex w-11 shrink-0 origin-top flex-col rounded-md bg-white text-center leading-none shadow-lg ring-1 ring-heading/10 transition-transform duration-500 ease-smooth group-hover:-rotate-6"
            >
              <span aria-hidden className="absolute -top-1 left-2.5 h-2 w-[3px] rounded-full bg-heading" />
              <span aria-hidden className="absolute -top-1 right-2.5 h-2 w-[3px] rounded-full bg-heading" />
              <span className="rounded-t-md bg-linear-to-r from-primary to-secondary pt-1.5 pb-1 text-[0.55rem] font-bold uppercase tracking-wider text-white">
                {month}
              </span>
              <span className="py-1.5 text-base font-extrabold text-heading">{day}</span>
            </time>

            <div className="min-w-0 flex-1 pt-2 pr-1">
              <h3 className="text-[0.8rem] font-semibold leading-snug wrap-break-word transition-colors group-hover:text-primary sm:text-sm">
                {event.title}
              </h3>
              {event.description && (
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-body">{event.description}</p>
              )}
              {/* The tags as chips in different colours. The place and time are in the hover preview. */}
              {!!event.tags?.length && (
                <ul className="mt-2 flex flex-wrap gap-1.5 text-[0.68rem] font-semibold">
                  {event.tags.slice(0, 3).map((tag) => (
                    <li key={tag} className={cn('max-w-full truncate rounded-sm px-2.5 py-0.5 ring-1 ring-inset', chipColour(tag))}>
                      {tag}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </AppLink>

      <AnimatePresence>
        {anchor && <EventPreview event={event} anchor={anchor.rect} source={anchor.source} onClose={closePreview} />}
      </AnimatePresence>
    </>
  )
}
