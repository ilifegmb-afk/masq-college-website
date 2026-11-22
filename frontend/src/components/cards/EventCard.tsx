import { useEffect, useRef } from 'react'
import { motion, useInView } from 'motion/react'
import { AppLink } from '@/components/ui'
import { useFormatters, useSplashGone, useSwing } from '@/hooks'
import { cn } from '@/lib'
import type { EventItem } from '@/types/home'

export type EventCardTone = 'dark' | 'primary' | 'light' | 'secondary'

/** Frame colour, the date tab in the same colour, and text colours that read on it. */
const tones: Record<EventCardTone, { frame: string; tab: string; text: string; muted: string }> = {
  dark: { frame: 'bg-heading', tab: 'bg-heading', text: 'text-white', muted: 'text-white/70' },
  primary: { frame: 'bg-primary', tab: 'bg-primary', text: 'text-white', muted: 'text-white/80' },
  light: { frame: 'border border-line bg-white', tab: 'bg-white', text: 'text-heading', muted: 'text-body' },
  secondary: { frame: 'bg-secondary', tab: 'bg-secondary', text: 'text-white', muted: 'text-white/85' },
}

interface EventCardProps {
  event: EventItem
  tone?: EventCardTone
  /** Seconds to wait, once the card is on screen, before it gives a small swing as if just hung up. */
  swingInDelay?: number
}

/**
 * An upcoming event as a framed photo hanging from a pin at its top: moving the mouse across it sets it
 * swinging (see useSwing). The date sits in a tab over the photo's corner, in the frame's colour.
 */
export function EventCard({ event, tone = 'dark', swingInDelay = 0 }: EventCardProps) {
  const { dateParts } = useFormatters()
  const { day, month } = dateParts(event.date)
  const { angle, onPointerEnter, onPointerMove, push } = useSwing()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const splashGone = useSplashGone()
  const colours = tones[tone]
  const details = [event.time, event.location].filter(Boolean).join(' · ')

  // Once it is on screen the card gives a small swing, as if it has just been hung up.
  useEffect(() => {
    if (!inView || !splashGone) return
    const timer = window.setTimeout(() => push(-70), swingInDelay * 1000)
    return () => window.clearTimeout(timer)
  }, [inView, splashGone, push, swingInDelay])

  // will-change puts the card on its own GPU layer, so swinging it only turns that layer instead of
  // repainting the photo, text and shadow on every frame.
  return (
    <motion.div
      ref={ref}
      style={{ rotate: angle }}
      onPointerEnter={onPointerEnter}
      onPointerMove={onPointerMove}
      className="origin-top will-change-transform"
    >
      <AppLink
        href={event.href}
        className={cn(
          'group block rounded-3xl p-3 shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary',
          colours.frame,
        )}
      >
        <div className="relative overflow-hidden rounded-2xl">
          <img
            src={event.imageUrl}
            alt=""
            loading="lazy"
            draggable={false}
            className="aspect-square w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-105"
          />
          <time
            dateTime={event.date}
            className={cn('absolute left-0 top-0 flex flex-col items-center rounded-br-2xl px-3.5 pb-2.5 pt-2 leading-none', colours.tab, colours.text)}
          >
            <span className="text-2xl font-bold">{day}</span>
            <span className="mt-1 text-xs font-semibold uppercase tracking-wider">{month}</span>
          </time>
        </div>

        <div className="px-2 pb-2 pt-4">
          <h3 className={cn('text-lg font-semibold uppercase leading-snug tracking-wide', colours.text)}>{event.title}</h3>
          {details && <p className={cn('mt-1.5 text-sm', colours.muted)}>{details}</p>}
        </div>
      </AppLink>
    </motion.div>
  )
}
