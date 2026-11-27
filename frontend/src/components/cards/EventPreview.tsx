import { useEffect } from 'react'
import type { IconType } from 'react-icons'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { FiArrowUpRight, FiCalendar, FiClock, FiMapPin } from 'react-icons/fi'
import { useFormatters } from '@/hooks'
import { cn, easeSmooth } from '@/lib'
import type { EventItem } from '@/types/home'

/** Width of the preview in pixels (w-96), and roughly its tallest height, to keep it inside the window. */
const CARD_WIDTH = 384
const CARD_MAX_HEIGHT = 520
/** Gap between the event card and the preview (room for the pointer arrow), and the closest it may come to the edges. */
const GAP = 18
const EDGE = 8

/** Chip colours for the tags. Each tag always gets the same colour (picked from its text). */
const chipColours = [
  'bg-sky-50 text-sky-700 ring-sky-200',
  'bg-violet-50 text-violet-700 ring-violet-200',
  'bg-amber-50 text-amber-800 ring-amber-200',
  'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'bg-rose-50 text-rose-700 ring-rose-200',
  'bg-indigo-50 text-indigo-700 ring-indigo-200',
  'bg-teal-50 text-teal-700 ring-teal-200',
  'bg-orange-50 text-orange-700 ring-orange-200',
]

function chipColour(tag: string) {
  let hash = 0
  for (const char of tag.toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return chipColours[Math.abs(hash) % chipColours.length]
}

/** Days from today to an ISO date: 0 today, 1 tomorrow, negative once it has passed. */
function daysUntil(isoDate: string): number {
  const [year, month, day] = isoDate.split('-').map(Number)
  const eventDay = new Date(year, month - 1, day)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((eventDay.getTime() - today.getTime()) / 86_400_000)
}

/** "Today", "Tomorrow" or "In 5 days"; nothing for a date that has passed. */
function countdown(days: number): string | null {
  if (days < 0) return null
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  return `In ${days} days`
}

type Side = 'left' | 'right'

// The preview grows out of the side facing the card; its contents follow one after another.
const card: Variants = {
  hidden: (side: Side) => ({ opacity: 0, scale: 0.96, x: side === 'right' ? -10 : 10 }),
  shown: {
    opacity: 1,
    scale: 1,
    x: 0,
    transition: { duration: 0.35, ease: easeSmooth, delayChildren: 0.1, staggerChildren: 0.05 },
  },
  exit: { opacity: 0, scale: 0.98, transition: { duration: 0.15 } },
}

const part: Variants = {
  hidden: { opacity: 0, y: 6 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.3, ease: easeSmooth } },
}

const photo: Variants = {
  hidden: { scale: 1.08 },
  shown: { scale: 1, transition: { duration: 0.8, ease: easeSmooth } },
}

interface EventPreviewProps {
  event: EventItem
  /** Where the hovered event card is on screen. */
  anchor: DOMRect
  /** Called when the page scrolls, since the preview is fixed to the window and would drift away from its card. */
  onClose: () => void
}

/**
 * The details of an event in a card beside the hovered event card, with a small arrow pointing at it: the whole
 * poster, a status line ("Upcoming event · In 5 days", or "Recent event" once the date has passed), the title, the date, time and venue as labelled rows, a short
 * description, the tags, and a footer naming what clicking the card opens. EventCard shows it after the mouse has
 * rested on the card for a second. It is drawn over the page (a portal), and the pointer passes through it.
 */
export function EventPreview({ event, anchor, onClose }: EventPreviewProps) {
  const { date } = useFormatters()

  useEffect(() => {
    window.addEventListener('scroll', onClose, { capture: true, passive: true })
    return () => window.removeEventListener('scroll', onClose, { capture: true })
  }, [onClose])

  // Beside the card: on the right if there is room, otherwise on the left. Lined up with the card's top, but kept
  // inside the window; the arrow stays level with the upper part of the card.
  const side: Side = anchor.right + GAP + CARD_WIDTH + EDGE <= window.innerWidth ? 'right' : 'left'
  const left = side === 'right' ? anchor.right + GAP : Math.max(EDGE, anchor.left - GAP - CARD_WIDTH)
  const top = Math.max(EDGE, Math.min(anchor.top, window.innerHeight - EDGE - CARD_MAX_HEIGHT))
  const arrowTop = Math.min(Math.max(anchor.top + 48 - top, 20), CARD_MAX_HEIGHT - 40)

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
      role="tooltip"
      custom={side}
      variants={card}
      initial="hidden"
      animate="shown"
      exit="exit"
      style={{ left, top, transformOrigin: `${side === 'right' ? 'left' : 'right'} ${arrowTop}px` }}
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

      {/* The whole poster, over a blurred copy of itself, with a soft shade at the bottom. */}
      <div className="relative aspect-video overflow-hidden rounded-t-xl bg-surface">
        <img src={event.imageUrl} alt="" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-60 blur-xl" />
        <motion.img variants={photo} src={event.imageUrl} alt="" className="relative h-full w-full object-contain" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-heading/25 to-transparent" />
      </div>

      <div className="px-5 pb-4 pt-4">
        <motion.p
          variants={part}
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
        </motion.p>

        <motion.p variants={part} className="mt-2 line-clamp-2 text-lg font-semibold leading-snug text-heading">
          {event.title}
        </motion.p>

        <motion.dl variants={part} className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-line py-4">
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
        </motion.dl>

        {event.description && event.description !== event.title && (
          <motion.p variants={part} className="mt-3 line-clamp-3 text-sm leading-relaxed">
            {event.description}
          </motion.p>
        )}

        {event.tags && event.tags.length > 0 && (
          <motion.ul variants={part} className="mt-3 flex flex-wrap gap-1.5">
            {event.tags.map((tag) => (
              <li key={tag} className={cn('rounded px-2 py-0.5 text-[0.7rem] font-semibold ring-1 ring-inset', chipColour(tag))}>
                {tag}
              </li>
            ))}
          </motion.ul>
        )}
      </div>

      {/* What clicking the card opens. */}
      <motion.div
        variants={part}
        className="flex items-center justify-between rounded-b-xl border-t border-line bg-surface px-5 py-3 text-sm"
      >
        <span className="font-semibold text-primary">{opensDocument ? 'View brochure' : 'View details'}</span>
        <span className="flex items-center gap-1.5 text-xs font-medium text-body">
          {opensDocument ? 'PDF · opens in a new tab' : 'Click the card'}
          <FiArrowUpRight aria-hidden className="text-primary" />
        </span>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
