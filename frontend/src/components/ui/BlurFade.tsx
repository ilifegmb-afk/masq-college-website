import { useRef } from 'react'
import type { ReactNode } from 'react'
import { motion, useInView } from 'motion/react'
import type { MotionProps, UseInViewOptions, Variants } from 'motion/react'
import { useSplashGone } from '@/hooks'
import { easeSmooth } from '@/lib'

interface BlurFadeProps extends MotionProps {
  children: ReactNode
  className?: string
  /** Length of the animation, in seconds. */
  duration?: number
  /** Wait before starting, in seconds. Give items in a row growing delays so they arrive one after another. */
  delay?: number
  /** How far the content travels, in pixels. */
  offset?: number
  /** The way the content moves as it appears: "up" rises into place. */
  direction?: 'up' | 'down' | 'left' | 'right'
  /** Wait until the content is scrolled into view (true), or play straight away (false, for the top of a page). */
  inView?: boolean
  /** How far inside the window the content must be before it plays; a negative margin means further in. */
  inViewMargin?: UseInViewOptions['margin']
  /** How blurred the content starts. */
  blur?: string
}

/**
 * Content that fades in, comes into focus and slides into place, once, when it scrolls into view.
 * From Magic UI: https://magicui.design/docs/components/blur-fade
 *
 * Adapted for this project: the defaults are the site's look (rising 16px over 0.6 s with the site's easing,
 * waiting until it is scrolled into view), it waits for the loading screen to go, and the custom `variant`
 * prop and the AnimatePresence wrapper (which had no effect) were dropped. Visitors who prefer reduced
 * motion get the fade without the movement (see MotionConfig in App.tsx).
 */
export function BlurFade({
  children,
  className,
  duration = 0.6,
  delay = 0,
  offset = 16,
  direction = 'up',
  inView = true,
  inViewMargin = '-50px',
  blur = '6px',
  ...props
}: BlurFadeProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inViewResult = useInView(ref, { once: true, margin: inViewMargin })
  const splashGone = useSplashGone()
  const show = splashGone && (!inView || inViewResult)

  const axis = direction === 'left' || direction === 'right' ? 'x' : 'y'
  const variants: Variants = {
    hidden: {
      [axis]: direction === 'right' || direction === 'down' ? -offset : offset,
      opacity: 0,
      filter: `blur(${blur})`,
    },
    visible: {
      x: 0,
      y: 0,
      opacity: 1,
      filter: 'blur(0px)',
      // Once in place, drop the filter altogether: a leftover blur(0px) still makes the browser treat the
      // content as filtered, which slows down anything that moves inside it.
      transitionEnd: { filter: 'none' },
    },
  }

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={show ? 'visible' : 'hidden'}
      variants={variants}
      transition={{ delay: 0.04 + delay, duration, ease: easeSmooth }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}
