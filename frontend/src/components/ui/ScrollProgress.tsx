import { motion, useScroll, useSpring } from 'motion/react'
import { cn } from '@/lib'

/** Whether the browser can tie an animation to the scroll position by itself (CSS scroll-driven animations). */
const cssScrollTimeline = typeof CSS !== 'undefined' && CSS.supports('animation-timeline: scroll()')

/**
 * A thin bar that fills from left to right as the visitor scrolls down the page.
 * From Magic UI: https://magicui.design/docs/components/scroll-progress
 *
 * Adapted for this project: brand colours, and it lies along the bottom edge of its parent (the sticky menu bar)
 * instead of the top of the window. The parent must be positioned. Where the browser supports it, the bar is
 * driven by CSS (the scroll-progress utility in index.css), which costs nothing on each frame; elsewhere Motion
 * drives it, with a spring that smooths out jumpy mouse-wheel scrolling.
 */
export function ScrollProgress({ className }: { className?: string }) {
  const classes = cn('absolute inset-x-0 -bottom-px h-0.5 origin-left bg-linear-to-r from-primary to-secondary', className)

  return cssScrollTimeline ? <div aria-hidden className={cn(classes, 'scroll-progress')} /> : <SpringScrollProgress className={classes} />
}

function SpringScrollProgress({ className }: { className: string }) {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 })

  return <motion.div aria-hidden style={{ scaleX }} className={className} />
}
