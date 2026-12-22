import { useRef, useState } from 'react'
import type { CSSProperties, MouseEvent, PointerEvent } from 'react'
import { useInView } from 'motion/react'
import { EventCard } from '@/components/cards'
import { useAutoplay } from '@/hooks'
import { cn } from '@/lib'
import type { EventItem } from '@/types/home'

/** How long each event holds still before the next one comes. */
const HOLD_MS = 2500
/**
 * The move from one event to the next: gentle at both ends. Only transform and opacity move, which every browser runs on
 * the graphics card. The blur and the shadow do not animate: those would be redrawn on every frame.
 */
const SLIDE = 'transition-[transform,opacity,visibility] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]'
/** How far a finger must move sideways to count as a swipe (px). */
const SWIPE_PX = 40
/** A finger resting on the card for longer than this is holding it, not tapping it open (ms). */
const TAP_MS = 400

/**
 * Where a card stands, by its place from the current one: the current card in front (with no transform or filter left
 * on it), the previous and next ones behind it at its sides, smaller, faded and slightly blurred, and the rest out of sight
 * further out, ready to come in.
 */
function pose(offset: number): CSSProperties {
  if (offset === 0) return { zIndex: 3, transform: 'none', filter: 'none', opacity: 1 }
  const side = Math.sign(offset)
  if (Math.abs(offset) === 1) return { zIndex: 2, transform: `translateX(${side * 15}%) scale(0.88)`, filter: 'blur(1px)', opacity: 0.75 }
  return { zIndex: 1, transform: `translateX(${side * 28}%) scale(0.76)`, filter: 'blur(1px)', opacity: 0, visibility: 'hidden' }
}

/**
 * The home page's events on phones: one event at a time, with the previous and next ones blurred in the background at
 * its sides. It holds for two and a half seconds, then moves off to the left behind the next one as that comes to the
 * front, without end. A finger resting on the card (or the mouse over it) holds it, and a swipe goes to the next or
 * previous event.
 *
 * All the cards lie on top of each other, so the section is always as tall as its tallest card and the page below
 * never jumps. Only the cards in sight, and the one coming after them, load their photo.
 */
export function EventsSlider({ events, paused }: { events: EventItem[]; paused: boolean }) {
  const listRef = useRef<HTMLUListElement>(null)
  const onScreen = useInView(listRef, { amount: 0.3 })
  const [current, setCurrent] = useState(0)
  const [held, setHeld] = useState(false)
  const count = events.length
  // The list can get shorter while it is shown (an event expires).
  const active = current % count

  const go = (by: 1 | -1) => setCurrent((active + by + count) % count)
  useAutoplay(() => go(1), HOLD_MS, count > 1 && onScreen && !held && !paused, active)

  /** How far a card is from the current one, the short way round: 1 is the next event, -1 the previous one. */
  const offsetOf = (index: number) => {
    const ahead = (index - active + count) % count
    return ahead > count / 2 ? ahead - count : ahead
  }

  // Where the finger came down; cleared once its swipe has been used, so one swipe moves one event.
  const startX = useRef<number | null>(null)
  const swiped = useRef(false)
  // When a finger came down (0 for a mouse).
  const touchedAt = useRef(0)

  const onPointerDown = (event: PointerEvent) => {
    startX.current = event.clientX
    swiped.current = false
    touchedAt.current = event.pointerType === 'mouse' ? 0 : event.timeStamp
    setHeld(true)
  }
  const onPointerMove = (event: PointerEvent) => {
    if (startX.current === null || count < 2) return
    const moved = event.clientX - startX.current
    if (Math.abs(moved) < SWIPE_PX) return
    startX.current = null
    swiped.current = true
    go(moved < 0 ? 1 : -1)
  }
  /** The finger is lifted, or the page takes over its touch to scroll. A mouse still over the card keeps holding it. */
  const onRelease = (event: PointerEvent) => {
    startX.current = null
    if (event.pointerType !== 'mouse') setHeld(false)
  }

  return (
    <ul
      ref={listRef}
      onPointerEnter={(event) => event.pointerType === 'mouse' && setHeld(true)}
      onPointerLeave={() => {
        startX.current = null
        setHeld(false)
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onRelease}
      onPointerCancel={onRelease}
      // Keyboard users: an event does not move away while its link has the focus.
      onFocus={(event) => event.target.matches(':focus-visible') && setHeld(true)}
      onBlur={() => setHeld(false)}
      // Lifting the finger after a swipe or a hold must not open the event; only a tap does.
      onClickCapture={(event: MouseEvent) => {
        const heldLong = touchedAt.current > 0 && event.timeStamp - touchedAt.current > TAP_MS
        if (swiped.current || heldLong) event.preventDefault()
        swiped.current = false
        touchedAt.current = 0
      }}
      // Nor does holding bring up the phone's own link menu.
      onContextMenu={(event) => touchedAt.current > 0 && event.preventDefault()}
      // Up and down still scrolls the page; sideways is ours.
      className="isolate grid touch-pan-y overflow-x-clip pt-2 pb-8 select-none [-webkit-touch-callout:none]"
    >
      {events.map((event, index) => {
        const offset = offsetOf(index)
        return (
          // Only the card in front can be tapped, reached with the keyboard or read out.
          <li key={event.id} inert={offset !== 0} style={pose(offset)} className={cn('col-start-1 row-start-1 min-w-0 px-9', SLIDE)}>
            <EventCard
              event={event}
              skipPhoto={offset < -1 || offset > 2}
              // A soft dark shadow all round, falling on the cards behind. The same on every card, so a move redraws nothing.
              className="shadow-[0_10px_32px_2px_rgb(15_23_42/0.32)]!"
            />
          </li>
        )
      })}
    </ul>
  )
}
