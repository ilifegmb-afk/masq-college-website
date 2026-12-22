import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { FiPlay } from 'react-icons/fi'
import { AnimatePresence } from 'motion/react'
import { AppLink } from '@/components/ui'
import { useFormatters } from '@/hooks'
import { chipColour, cn, countdown, daysUntil } from '@/lib'
import type { EventItem } from '@/types/home'
import { EventPreview } from './EventPreview'

/** How long after the mouse reaches a card its preview opens. */
const PREVIEW_DELAY_MS = 500

interface EventCardProps {
  event: EventItem
  /** Leaves the card out of the keyboard's Tab order, e.g. for the repeated copies in the events marquee. */
  skipFocus?: boolean
  /** A roomier card (e.g. on the Events page): a bigger title and a little more space around the text. */
  tall?: boolean
  /** A small card (e.g. in a department's Activities tab): a wide, short photo, a smaller title and two lines of description. */
  compact?: boolean
  /** Leaves the photo out for now, e.g. on a hidden card, so it is not downloaded before it is needed. */
  skipPhoto?: boolean
  className?: string
}

/**
 * An upcoming event as a card: the photo filling a framed window, with a countdown at its top right and a
 * small tear-off calendar with the date at its bottom right; then, from the card's left edge, the title, description
 * and tags as coloured chips.
 * Pointing at it with the mouse opens a preview beside it with the details half a second later (see EventPreview).
 * On hover its edge turns blue to violet, the photo zooms with a sweep of light and the calendar tips over a little.
 * The card itself does not move: lifting it would move it out from under a pointer near its edge, which would close
 * and reopen the preview over and over.
 */
export function EventCard({ event, skipFocus = false, tall = false, compact = false, skipPhoto = false, className }: EventCardProps) {
  const { dateParts } = useFormatters()
  const { day, month } = dateParts(event.date)
  const soon = countdown(daysUntil(event.date))
  const opensDocument = /\.pdf($|\?)/i.test(event.href)
  // The label at the photo's top right: Live, a countdown or Completed.
  const badge = 'right-3 top-3 gap-1.5 px-2.5 py-1 text-[0.7rem]'

  // The preview opens where the card is at that moment (its row stops moving while the pointer is on it).
  const [anchor, setAnchor] = useState<{ rect: DOMRect; source: Node } | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const closePreview = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = undefined
    setAnchor(null)
  }, [])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Half a second after the mouse reaches the card (moving on over the card does not restart the wait; leaving it
  // cancels it). pointermove as well as pointerenter, so it also opens again after a scroll closed it while the mouse
  // stayed on the card.
  const openPreview = (event: PointerEvent<HTMLAnchorElement>) => {
    // Mouse only: on touch screens there is no hover, and a tap opens the event anyway.
    if (event.pointerType !== 'mouse' || anchor || timer.current !== undefined) return
    const card = event.currentTarget
    timer.current = window.setTimeout(() => {
      timer.current = undefined
      setAnchor({ rect: card.getBoundingClientRect(), source: card })
    }, PREVIEW_DELAY_MS)
  }

  return (
    <>
      <AppLink
        href={event.href}
        draggable={false}
        tabIndex={skipFocus ? -1 : undefined}
        // Links to other websites (e.g. the event's PDF brochure on the admin server) open in a new tab.
        {...(/^https?:/.test(event.href) && { target: '_blank', rel: 'noopener noreferrer' })}
        onPointerEnter={openPreview}
        onPointerMove={openPreview}
        onPointerLeave={closePreview}
        onPointerDown={closePreview}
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
          <div className={cn('relative overflow-hidden rounded-lg bg-surface', compact ? 'aspect-video' : 'aspect-4/3')}>
            {!skipPhoto && (
              <img
                src={event.imageUrl}
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
                className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-110"
              />
            )}
            {/* A band of light that crosses the photo once on hover. */}
            <span
              aria-hidden
              className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-white/35 to-transparent group-hover:left-[130%] group-hover:transition-[left] group-hover:duration-1000 motion-reduce:hidden"
            />
            {opensDocument && <span className="sr-only">View brochure (PDF)</span>}
            {event.isLive ? (
              <span className={cn('absolute flex items-center rounded-md bg-red-600 font-bold tracking-wider text-white uppercase shadow-md', badge)}>
                <span aria-hidden className="relative flex h-2 w-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-white/80 motion-reduce:animate-none" />
                  <span className="relative h-2 w-2 rounded-full bg-white" />
                </span>
                Live
              </span>
            ) : soon ? (
              <span className={cn('absolute flex items-center rounded-md bg-white font-semibold text-heading shadow-md', badge)}>
                <span aria-hidden className="relative flex h-2 w-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-primary/60 motion-reduce:animate-none" />
                  <span className="relative h-2 w-2 rounded-full bg-primary" />
                </span>
                {soon}
              </span>
            ) : (
              // A past event (the Events page lists those too).
              <span className={cn('absolute rounded-md bg-white/90 font-semibold text-body shadow-md', badge)}>
                Completed
              </span>
            )}
            {event.videoUrl && (
              <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-md bg-black/65 px-2.5 py-1 text-[0.7rem] font-semibold text-white">
                <FiPlay aria-hidden className="text-xs" />
                Video
              </span>
            )}
            {/* The tear-off calendar on the photo's lower right: the month on a gradient strip with two binder rings, the day below. */}
            <time
              dateTime={event.date}
              className="absolute right-3 bottom-3 z-10 flex w-11 origin-top flex-col rounded-md bg-white text-center leading-none shadow-lg ring-1 ring-heading/10 transition-transform duration-500 ease-smooth group-hover:rotate-6"
            >
              <span aria-hidden className="absolute -top-1 left-2.5 h-2 w-[3px] rounded-full bg-heading" />
              <span aria-hidden className="absolute -top-1 right-2.5 h-2 w-[3px] rounded-full bg-heading" />
              <span className="rounded-t-md bg-linear-to-r from-primary to-secondary pt-1.5 pb-1 text-[0.55rem] font-bold tracking-wider text-white uppercase">
                {month}
              </span>
              <span className="py-1.5 text-base font-extrabold text-heading">{day}</span>
            </time>
          </div>

          <div className={cn('flex flex-1 flex-col px-2 pb-2', tall ? 'pt-4' : compact ? 'pt-2.5' : 'pt-3')}>
            <div className="min-w-0">
              <h3
                className={cn(
                  'font-semibold leading-snug wrap-break-word transition-colors group-hover:text-primary',
                  tall ? 'text-xl' : compact ? 'line-clamp-2 text-sm' : 'text-base sm:text-lg',
                )}
              >
                {event.title}
              </h3>
              {event.description && (
                <div className={cn('border-t border-line', tall ? 'mt-3 pt-3' : compact ? 'mt-2 pt-2' : 'mt-2.5 pt-2.5')}>
                  {/* The clamp is on its own element: with the padding above, a cut-off line would show through. */}
                  <p className={cn('text-body', compact ? 'line-clamp-2 text-xs leading-relaxed' : 'line-clamp-3 text-sm leading-relaxed')}>
                    {event.description}
                  </p>
                </div>
              )}
              {/* The tags as chips in different colours. The place and time are in the hover preview. */}
              {!!event.tags?.length && (
                <ul className={cn('flex flex-wrap gap-1.5 border-t border-line text-[0.68rem] font-semibold', tall ? 'mt-3 pt-3' : 'mt-2.5 pt-2.5')}>
                  {event.tags.slice(0, compact ? 2 : 3).map((tag) => (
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
