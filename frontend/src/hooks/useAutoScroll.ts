import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

/**
 * Makes a tall list scroll upward by itself, forever, like a news ticker.
 *
 * `contentRef` is the list inside the scrolling `viewportRef` element. The caller renders a second
 * copy of the list straight after it whenever this hook returns `true`; when the scroll position
 * reaches the end of the first copy it wraps back, so the loop has no visible jump. The viewport
 * stays scrollable by hand. Pass `enabled = false` to hold it still (e.g. while hovered).
 *
 * Returns `false` (and does nothing) when the list fits without scrolling or the user prefers
 * reduced motion.
 */
export function useAutoScroll(
  viewportRef: RefObject<HTMLElement | null>,
  contentRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  pixelsPerSecond = 36,
): boolean {
  const reducedMotion = usePrefersReducedMotion()
  const [overflowing, setOverflowing] = useState(false)
  const looping = overflowing && !reducedMotion
  // Height of one copy of the list, measured when it changes size, so the loop never has to measure on a frame.
  const loopHeightRef = useRef(0)

  // Does the list need to scroll at all?
  useEffect(() => {
    const viewport = viewportRef.current
    const content = contentRef.current
    if (!viewport || !content) return

    const measure = () => {
      loopHeightRef.current = content.offsetHeight
      setOverflowing(content.offsetHeight > viewport.clientHeight)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    observer.observe(content)

    return () => observer.disconnect()
  }, [viewportRef, contentRef])

  // Move it.
  useEffect(() => {
    const viewport = viewportRef.current
    const content = contentRef.current
    if (!looping || !enabled || !viewport || !content) return

    let frame = 0
    let lastTime = 0
    // Kept as a float: browsers round scrollTop, which would swallow sub-pixel steps.
    let position = viewport.scrollTop

    // The user scrolled by hand: carry on from where they left it. Checked when the browser reports a scroll rather
    // than on every frame, because reading scrollTop (or a height) on a frame makes the browser lay out the page there
    // and then.
    const onScroll = () => {
      if (Math.abs(viewport.scrollTop - position) > 1.5) position = viewport.scrollTop
    }
    viewport.addEventListener('scroll', onScroll, { passive: true })

    const tick = (now: number) => {
      const elapsed = lastTime ? Math.min(now - lastTime, 100) : 0
      lastTime = now

      position += (pixelsPerSecond * elapsed) / 1000
      const loopHeight = loopHeightRef.current
      if (loopHeight > 0 && position >= loopHeight) position -= loopHeight
      viewport.scrollTop = position

      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      viewport.removeEventListener('scroll', onScroll)
    }
  }, [viewportRef, contentRef, looping, enabled, pixelsPerSecond])

  return looping
}
