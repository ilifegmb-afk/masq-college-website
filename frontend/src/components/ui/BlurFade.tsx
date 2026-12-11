import { useRef } from 'react'
import type { ReactNode } from 'react'
import { motion, useInView } from 'motion/react'
import type { MotionProps, UseInViewOptions, Variants } from 'motion/react'
import { usePrefersReducedMotion, useSplashGone } from '@/hooks'
import { easeSmooth } from '@/lib'

/** Every `delay` is played at this share of its value, so staggered rows arrive briskly. */
const PACE = 0.6

interface BlurFadeProps extends MotionProps {
  children: ReactNode
  className?: string
  /** Length of the animation, in seconds. */
  duration?: number
  /** Wait before starting, in seconds (played at 60%, see PACE). Give items in a row growing delays so they arrive one after another. */
  delay?: number
  /** How far the content travels, in pixels. */
  offset?: number
  /** The way the content moves as it appears: "up" rises into place. */
  direction?: 'up' | 'down' | 'left' | 'right'
  /** Wait until the content is scrolled into view (true), or play straight away (false, for the top of a page). */
  inView?: boolean
  /** How far inside the window the content must be before it plays; a negative margin means further in. */
  inViewMargin?: UseInViewOptions['margin']
  /** How blurred the content starts, e.g. "6px". None by default: a blur is redrawn on every frame, which costs smoothness. */
  blur?: string
}

/**
 * Content that fades in and slides into place, once, when it scrolls into view.
 * From Magic UI: https://magicui.design/docs/components/blur-fade
 *
 * Adapted for this project: the defaults are the site's look (rising 12px over 0.4 s with the site's easing,
 * waiting until it is scrolled into view), it waits for the loading screen to go, and the custom `variant`
 * prop and the AnimatePresence wrapper (which had no effect) were dropped.
 *
 * Performance: only `opacity` and one whole `transform` string are animated (no blur unless asked for), so Motion
 * hands the animation to the browser, which runs it on the graphics card; Motion's separate x / y values would run
 * in JavaScript on every frame and stutter whenever the page is busy. Because MotionConfig's reduced-motion setting
 * does not cover `transform` strings, visitors who prefer reduced motion are handled here: they get the fade only.
 */
export function BlurFade({
  children,
  className,
  duration = 0.4,
  delay = 0,
  offset = 12,
  direction = 'up',
  inView = true,
  inViewMargin = '-50px',
  blur,
  ...props
}: BlurFadeProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inViewResult = useInView(ref, { once: true, margin: inViewMargin })
  const splashGone = useSplashGone()
  const reducedMotion = usePrefersReducedMotion()
  const show = splashGone && (!inView || inViewResult)

  const distance = reducedMotion ? 0 : direction === 'right' || direction === 'down' ? -offset : offset
  const horizontal = direction === 'left' || direction === 'right'
  const start = horizontal ? `translate(${distance}px, 0px)` : `translate(0px, ${distance}px)`

  const variants: Variants = {
    hidden: { opacity: 0, transform: start, ...(blur ? { filter: `blur(${blur})` } : {}) },
    visible: {
      opacity: 1,
      transform: 'translate(0px, 0px)',
      ...(blur ? { filter: 'blur(0px)' } : {}),
      // Once in place, drop the transform (and any filter) altogether, so the content is no longer a separate
      // layer and nothing inside it is treated as moved or filtered.
      transitionEnd: { transform: 'none', ...(blur ? { filter: 'none' } : {}) },
    },
  }

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={show ? 'visible' : 'hidden'}
      variants={variants}
      transition={{ delay: 0.04 + delay * PACE, duration, ease: easeSmooth }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}
