import { useRef } from 'react'
import { motion, useInView } from 'motion/react'
import { usePrefersReducedMotion, useSplashGone } from '@/hooks'
import { cn, easeCurtain, easeSmooth } from '@/lib'

interface ImageRevealProps {
  src: string
  alt?: string
  /** Classes for the frame, e.g. size and rounding. The photo fills it. */
  className?: string
  /** Classes for the photo itself, e.g. hover effects. */
  imageClassName?: string
  /** Wait before starting, in seconds, so photos in a row reveal one after another. */
  delay?: number
}

/**
 * A photo uncovered from the bottom up, like a curtain rising, once it scrolls into view. At the same time
 * the photo settles from a slight zoom. It waits for the loading screen; with reduced motion it simply shows.
 */
export function ImageReveal({ src, alt = '', className, imageClassName, delay = 0 }: ImageRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const splashGone = useSplashGone()
  const reducedMotion = usePrefersReducedMotion()
  const show = reducedMotion || (inView && splashGone)

  return (
    <div ref={ref} className={cn('relative overflow-hidden', className)}>
      <motion.div
        className="h-full w-full"
        initial={reducedMotion ? false : { clipPath: 'inset(100% 0% 0% 0%)' }}
        animate={show ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
        transition={{ duration: 1.1, delay, ease: easeCurtain }}
      >
        <motion.img
          src={src}
          alt={alt}
          loading="lazy"
          initial={reducedMotion ? false : { scale: 1.25 }}
          animate={show ? { scale: 1 } : undefined}
          transition={{ duration: 1.6, delay, ease: easeSmooth }}
          className={cn('h-full w-full object-cover', imageClassName)}
        />
      </motion.div>
    </div>
  )
}
