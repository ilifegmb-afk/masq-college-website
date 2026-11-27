import { useRef } from 'react'
import type { ReactNode } from 'react'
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

interface ScrollMarqueeProps {
  /** Which way the row drifts. */
  direction?: 'left' | 'right'
  /** Seconds the row takes to move one full set of items along, at its resting speed. */
  loopSeconds?: number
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
 * on it or an item in it has keyboard focus, so items can be read and clicked, and rests while it is off screen.
 * With reduced motion it holds still and scrolls sideways by hand instead.
 */
export function ScrollMarquee({
  direction = 'left',
  loopSeconds = 60,
  itemCount,
  minItemsPerSet = 6,
  className,
  children,
}: ScrollMarqueeProps) {
  const ref = useRef<HTMLDivElement>(null)
  const onScreen = useInView(ref)
  const still = usePrefersReducedMotion()
  const { scrollY } = useScroll()
  const scrollSpeed = useVelocity(scrollY)

  // How far the row has moved, as a percentage of its own width. The row holds two identical halves, so moving
  // it by 50% looks exactly like not moving it at all: the position wraps around within 0% to -50%.
  const offset = useMotionValue(direction === 'left' ? 0 : -50)
  const x = useTransform(offset, (value) => `${value}%`)
  const speed = useRef(1)
  const paused = useRef(false)

  useAnimationFrame((_, delta) => {
    if (!onScreen || still) return
    const seconds = Math.min(delta, 100) / 1000

    // Scrolling pushes the speed up straight away; afterwards it eases back down to the resting speed. Under the
    // pointer the row comes to a stop quickly (in about a third of a second), so popups stay beside their item.
    const target = Math.min(MAX_BOOST, Math.max(1, Math.abs(scrollSpeed.get()) / BOOST_DIVISOR))
    const resting = paused.current ? 0 : 1
    const easing = paused.current ? seconds * 12 : (seconds * 3) / BOOST_FADE_SECONDS
    speed.current =
      !paused.current && target > speed.current
        ? target
        : speed.current + (resting - speed.current) * Math.min(1, easing)

    const step = (50 / loopSeconds) * speed.current * seconds
    offset.set(wrap(-50, 0, offset.get() + (direction === 'left' ? -step : step)))
  })

  if (still) {
    return (
      <div ref={ref}>
        <ul className={cn('flex overflow-x-auto scrollbar-slim', className)}>{children(0)}</ul>
      </div>
    )
  }

  // Enough copies of the set that one set is wider than the screen, then the whole thing twice for the loop.
  const sets = Math.max(1, Math.ceil(minItemsPerSet / Math.max(1, itemCount)))

  return (
    <div
      ref={ref}
      onPointerEnter={() => (paused.current = true)}
      onPointerLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      <motion.ul style={{ x }} className={cn('flex w-max will-change-transform', className)}>
        {Array.from({ length: sets * 2 }, (_, copy) => children(copy))}
      </motion.ul>
    </div>
  )
}
