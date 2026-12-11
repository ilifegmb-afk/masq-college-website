import { useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

/**
 * Counts from 0 up to `target` once `start` becomes true, slowing down near the end, and shows each step (through
 * `format`) in the element the returned ref is attached to. Render that element empty: <span ref={countRef} />.
 *
 * The number is written straight into the element on each frame instead of through React state, so the page is not
 * re-rendered 60 times a second while the figures count (which made other animations stutter meanwhile).
 * Visitors who prefer reduced motion get the final number straight away.
 */
export function useCountUp<T extends HTMLElement = HTMLSpanElement>(
  target: number,
  start: boolean,
  format: (value: number) => string,
  durationMs = 1500,
): RefObject<T | null> {
  const ref = useRef<T>(null)
  const reducedMotion = usePrefersReducedMotion()
  // `format` is often a new function on each render; the count keeps using the latest one without restarting.
  const formatRef = useRef(format)
  useLayoutEffect(() => {
    formatRef.current = format
  })

  // A layout effect, so the first number is in place before the element is first painted.
  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const show = (value: number) => {
      element.textContent = formatRef.current(value)
    }

    if (reducedMotion) return show(target)
    if (!start) return show(0)

    let frame = 0
    const startedAt = performance.now()

    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / durationMs, 1)
      const eased = 1 - (1 - progress) ** 3 // fast at first, gentle at the end
      show(Math.round(eased * target))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [start, target, durationMs, reducedMotion])

  return ref
}
