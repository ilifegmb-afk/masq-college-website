import { useRef } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useTransform,
  useVelocity,
  wrap,
} from 'motion/react'
import { usePrefersReducedMotion } from '@/hooks'
import { cn } from '@/lib'

/** Scrolling the page speeds the row up: page scroll speed (px/s) divided by this, between 1x and 6x... */
const BOOST_DIVISOR = 200
const MAX_BOOST = 6
/** ...and the extra speed fades away over about this many seconds once scrolling stops. */
const BOOST_FADE_SECONDS = 1.5
/** A finger must move this far sideways (px) before it drags the row, so a tap still opens an item. */
const DRAG_START_PX = 8
/** How quickly the row's glide after a flick dies away (per second). */
const FLING_FADE = 3

interface ScrollMarqueeProps {
  /** Which way the row drifts. */
  direction?: 'left' | 'right'
  /** Seconds the row takes to move one full set of items along, at its resting speed. */
  loopSeconds?: number
  /**
   * Seconds each item takes to move its own width along, at the resting speed: the same pace however many items there
   * are (with loopSeconds, more items move faster). Used in place of loopSeconds when given.
   */
  secondsPerItem?: number
  /** The most that scrolling the page speeds the row up, as a multiple of its resting speed. */
  maxBoost?: number
  /** Brings the row to a stop, e.g. from a Pause button (touch screens have no hover to stop it with). */
  paused?: boolean
  /** Items in one set, to work out how many copies it takes to fill the screen. */
  itemCount: number
  /** Each set is repeated until it has at least this many items, so a set is always wider than the screen. */
  minItemsPerSet?: number
  /** Classes for the list, e.g. padding to leave room for hover effects. */
  className?: string
  /**
   * Renders one set of items as <li> elements. Space between items must be padding inside each <li>, not a gap or
   * margin, so one set is exactly half the row and the loop joins up without a jump. `copy` is 0 for the first set;
   * the other copies only repeat it, so give their items `aria-hidden` and take them out of the Tab order
   * (not `inert`, which would stop them working with the mouse).
   */
  children: (copy: number) => ReactNode
}

/**
 * A full-width row of items that drifts sideways without end, after the FLST "marquee two lines" (rebuilt with
 * Motion). Scrolling the page speeds it up for a moment, then it eases back. It comes to a stop while the pointer is
 * on it, an item in it has keyboard focus or `paused` is set, so items can be read and clicked, and rests while it is
 * off screen. On touch screens a finger can also drag it sideways; a flick sends it gliding on for a moment before it
 * drifts again (an upward or downward swipe still scrolls the page).
 * With reduced motion it holds still and scrolls sideways by hand instead.
 */
export function ScrollMarquee({
  direction = 'left',
  loopSeconds = 60,
  secondsPerItem,
  maxBoost = MAX_BOOST,
  paused = false,
  itemCount,
  minItemsPerSet = 6,
  className,
  children,
}: ScrollMarqueeProps) {
  const ref = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const onScreen = useInView(ref)
  const still = usePrefersReducedMotion()
  const { scrollY } = useScroll()
  const scrollSpeed = useVelocity(scrollY)

  // Enough copies of the set that one set is wider than the screen; the row holds all of them twice, for the loop.
  const sets = Math.max(1, Math.ceil(minItemsPerSet / Math.max(1, itemCount)))
  const secondsPerLoop = secondsPerItem ? secondsPerItem * sets * Math.max(1, itemCount) : loopSeconds

  // How far the row has moved, as a percentage of its own width. The row holds two identical halves, so moving
  // it by 50% looks exactly like not moving it at all: the position wraps around within 0% to -50%.
  const offset = useMotionValue(direction === 'left' ? 0 : -50)
  const x = useTransform(offset, (value) => `${value}%`)
  const speed = useRef(1)
  // The pointer is on the row, or an item in it has keyboard focus.
  const held = useRef(false)
  // A finger on the row: where it was last seen and when, how fast it moved the row (% of its width a second), and
  // whether it has moved far enough to count as a drag.
  const drag = useRef<{ x: number; time: number; velocity: number; moved: boolean } | null>(null)
  // The speed a flick left the row with (% of its width a second), dying away.
  const fling = useRef(0)
  // A drag has just ended: the click that the lifted finger may still send must not open the item under it.
  const dragged = useRef(false)

  useAnimationFrame((_, delta) => {
    if (!onScreen || still) return
    const seconds = Math.min(delta, 100) / 1000
    // While a finger drags the row, it alone moves it; the drift starts again from a standstill afterwards.
    if (drag.current?.moved) {
      speed.current = 0
      return
    }
    if (fling.current) {
      offset.set(wrap(-50, 0, offset.get() + fling.current * seconds))
      fling.current = Math.abs(fling.current) < 0.05 ? 0 : fling.current * Math.exp(-FLING_FADE * seconds)
    }
    const stopping = paused || held.current

    // Scrolling pushes the speed up straight away; afterwards it eases back down to the resting speed. Under the
    // pointer (or when paused) the row comes to a stop quickly, in about a third of a second, so popups stay beside
    // their item.
    const target = Math.min(maxBoost, Math.max(1, Math.abs(scrollSpeed.get()) / BOOST_DIVISOR))
    const resting = stopping ? 0 : 1
    const easing = stopping ? seconds * 12 : (seconds * 3) / BOOST_FADE_SECONDS
    speed.current =
      !stopping && target > speed.current
        ? target
        : speed.current + (resting - speed.current) * Math.min(1, easing)

    const step = (50 / secondsPerLoop) * speed.current * seconds
    offset.set(wrap(-50, 0, offset.get() + (direction === 'left' ? -step : step)))
  })

  // Touch and pen only: the mouse stops the row by resting on it.
  const startDrag = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') return
    dragged.current = false
    fling.current = 0
    drag.current = { x: event.clientX, time: event.timeStamp, velocity: 0, moved: false }
  }
  const moveDrag = (event: PointerEvent) => {
    const finger = drag.current
    const width = listRef.current?.offsetWidth
    if (!finger || !width) return
    const dx = event.clientX - finger.x
    if (!finger.moved && Math.abs(dx) < DRAG_START_PX) return
    finger.moved = true
    const by = (dx / width) * 100
    offset.set(wrap(-50, 0, offset.get() + by))
    const velocity = (by / Math.max(event.timeStamp - finger.time, 1)) * 1000
    finger.velocity = finger.velocity * 0.2 + velocity * 0.8
    finger.x = event.clientX
    finger.time = event.timeStamp
  }
  const endDrag = (event: PointerEvent) => {
    const finger = drag.current
    drag.current = null
    if (!finger?.moved) return
    dragged.current = true
    // A finger that stopped before it lifted leaves the row where it is.
    fling.current = event.timeStamp - finger.time < 100 ? finger.velocity : 0
  }

  if (still) {
    return (
      <div ref={ref}>
        <ul className={cn('flex overflow-x-auto scrollbar-slim', className)}>{children(0)}</ul>
      </div>
    )
  }

  return (
    <div
      ref={ref}
      onPointerEnter={() => (held.current = true)}
      onPointerLeave={() => (held.current = false)}
      onFocus={() => (held.current = true)}
      onBlur={() => (held.current = false)}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(event) => {
        if (!dragged.current) return
        dragged.current = false
        event.preventDefault()
        event.stopPropagation()
      }}
      // Sideways moves are the row's; up and down still scroll the page.
      className="touch-pan-y"
    >
      <motion.ul ref={listRef} style={{ x }} className={cn('flex w-max will-change-transform', className)}>
        {Array.from({ length: sets * 2 }, (_, copy) => children(copy))}
      </motion.ul>
    </div>
  )
}
