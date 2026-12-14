import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { useInView } from 'motion/react'
import { annotate } from 'rough-notation'
import type { RoughAnnotation } from 'rough-notation/lib/model'
import { usePrefersReducedMotion, useSplashGone } from '@/hooks'

type AnnotationAction = 'highlight' | 'underline' | 'box' | 'circle' | 'strike-through' | 'crossed-off' | 'bracket'

interface HighlighterProps {
  children: ReactNode
  /** How the text is marked: a marker highlight, an underline, a box, a circle, ... */
  action?: AnnotationAction
  /** Colour of the mark. Any CSS colour (see the default: the site's purple, see-through). */
  color?: string
  strokeWidth?: number
  /** How long the mark takes to draw, in milliseconds. */
  animationDuration?: number
  /** How many passes the hand-drawn mark makes. */
  iterations?: number
  padding?: number
  multiline?: boolean
  /** Wait this long (ms) after the text comes into view, e.g. for a heading's words to rise into place first. */
  delay?: number
}

/**
 * Text marked with a hand-drawn annotation that draws itself when it scrolls into view. From Magic UI:
 * https://magicui.design/docs/components/highlighter (built on rough-notation).
 *
 * Adapted for this project: it waits for the loading screen to go (like the other entrance effects), it can wait a
 * little longer (`delay`), it is drawn without animating for visitors who prefer reduced motion, and it is redrawn
 * only when the marked text itself changes size (the original also redrew it whenever the page's height changed,
 * which happens many times while the page's images load).
 */
export function Highlighter({
  children,
  action = 'highlight',
  color = 'rgb(185 102 231 / 0.28)',
  strokeWidth = 1.5,
  animationDuration = 800,
  iterations = 2,
  padding = 2,
  multiline = true,
  delay = 0,
}: HighlighterProps) {
  const elementRef = useRef<HTMLSpanElement>(null)
  const inView = useInView(elementRef, { once: true, margin: '-10%' })
  const splashGone = useSplashGone()
  const reducedMotion = usePrefersReducedMotion()
  const shouldShow = splashGone && inView

  useLayoutEffect(() => {
    const element = elementRef.current
    if (!shouldShow || !element) return

    const annotation: RoughAnnotation = annotate(element, {
      type: action,
      color,
      strokeWidth,
      animate: !reducedMotion,
      animationDuration,
      iterations,
      padding,
      multiline,
    })
    const timer = window.setTimeout(() => annotation.show(), reducedMotion ? 0 : delay)

    // Redraw (without the drawing animation) when the text's own size changes, e.g. it wraps onto another line.
    let firstCall = true
    const resizeObserver = new ResizeObserver(() => {
      if (firstCall) {
        firstCall = false
        return
      }
      annotation.animate = false
      annotation.hide()
      annotation.show()
    })
    resizeObserver.observe(element)

    return () => {
      window.clearTimeout(timer)
      resizeObserver.disconnect()
      annotation.remove()
    }
  }, [shouldShow, reducedMotion, action, color, strokeWidth, animationDuration, iterations, padding, multiline, delay])

  // rough-notation puts its drawing just before the marked text and places it against the nearest positioned element.
  // The outer span is that element, so the mark moves with the text when anything above it changes height (images
  // loading, sections rendering as they come near, tabs switching); otherwise it would stay where it was first drawn.
  return (
    <span className="relative inline-block">
      <span ref={elementRef} className="relative inline-block bg-transparent">
        {children}
      </span>
    </span>
  )
}
