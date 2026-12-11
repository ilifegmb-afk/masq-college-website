import { useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'motion/react'
import { FiSend } from 'react-icons/fi'
import { usePrefersReducedMotion, useSplashGone } from '@/hooks'
import { cn, easeSmooth } from '@/lib'

/** A looping flight path that ends climbing to the top right, where the paper plane rests. */
const TRAIL = 'M2 66 C 30 72, 44 40, 72 44 S 106 78, 130 58 S 166 40, 186 14'

interface PaperPlaneTrailProps {
  /** While true the plane has flown off (the message is being sent, or has been). */
  away: boolean
  className?: string
}

/**
 * Decoration beside the contact form's title: when it scrolls into view a dashed flight path draws itself and a paper
 * plane glides in at its end. When the form is sent, the plane takes off out of the corner; it comes back for the next
 * message. Purely decorative, so hidden from screen readers. With reduced motion the path is simply there and the
 * plane only fades.
 */
export function PaperPlaneTrail({ away, className }: PaperPlaneTrailProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const splashGone = useSplashGone()
  const reducedMotion = usePrefersReducedMotion()
  // After its first arrival the plane comes back quickly; the first time it waits for the path to finish drawing.
  const [arrived, setArrived] = useState(false)
  const show = splashGone && inView
  const maskId = `plane-trail-${useId().replace(/[^\w-]/g, '')}`

  return (
    <div ref={ref} aria-hidden className={cn('pointer-events-none relative h-20 w-50 text-primary', className)}>
      <svg viewBox="0 0 200 80" fill="none" className="h-full w-full overflow-visible">
        {/* The dashed path shows through a solid copy of itself that draws from start to end. */}
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-10" y="-10" width="220" height="100">
          <motion.path
            d={TRAIL}
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            initial={{ pathLength: reducedMotion ? 1 : 0 }}
            animate={show ? { pathLength: 1 } : undefined}
            transition={{ duration: 1.4, delay: 0.2, ease: easeSmooth }}
          />
        </mask>
        <motion.path
          d={TRAIL}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 6"
          strokeLinecap="round"
          mask={`url(#${maskId})`}
          animate={{ opacity: away ? 0.25 : 0.5 }}
          transition={{ duration: 0.6 }}
        />
      </svg>

      <span className="absolute top-[17.5%] left-[93%] -translate-x-1/2 -translate-y-1/2">
        <AnimatePresence>
          {!away && (
            <motion.span
              key="plane"
              initial={{ opacity: 0, x: -18, y: 16 }}
              animate={show ? { opacity: 1, x: 0, y: 0, scale: 1 } : undefined}
              exit={{ opacity: 0, x: 150, y: -110, scale: 0.6, transition: { duration: 0.9, ease: [0.55, 0, 0.8, 0.3] } }}
              transition={{ duration: 0.6, delay: arrived ? 0.2 : 1.2, ease: easeSmooth }}
              onAnimationComplete={() => setArrived(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg text-primary shadow-lg ring-1 shadow-primary/20 ring-line"
            >
              <FiSend />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </div>
  )
}
