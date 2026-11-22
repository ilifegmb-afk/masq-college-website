import { Fragment, useRef } from 'react'
import { motion, stagger, useInView } from 'motion/react'
import type { Variants } from 'motion/react'
import { useSplashGone } from '@/hooks'
import { easeSmooth } from '@/lib'

interface TextRevealProps {
  text: string
  /** Wait until the text is scrolled into view (true), or play straight away (false, for the top of a page). */
  inView?: boolean
  /** Wait before starting, in seconds. */
  delay?: number
}

const wordVariants: Variants = {
  hidden: { y: '110%' },
  shown: { y: '0%', transition: { duration: 0.8, ease: easeSmooth } },
}

/**
 * Text whose words rise into place one after another, each from behind its own mask. Put it inside a
 * heading: <h2><TextReveal text={title} /></h2>. Screen readers get the whole text in one piece.
 * It waits for the loading screen to go, like BlurFade. With reduced motion the words simply appear.
 */
export function TextReveal({ text, inView = true, delay = 0 }: TextRevealProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '-50px' })
  const splashGone = useSplashGone()
  const show = splashGone && (!inView || seen)
  const words = text.split(/\s+/).filter(Boolean)

  return (
    <span ref={ref}>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden
        initial="hidden"
        animate={show ? 'shown' : 'hidden'}
        transition={{ delayChildren: stagger(0.06, { startDelay: delay }) }}
      >
        {words.map((word, i) => (
          <Fragment key={i}>
            {i > 0 && ' '}
            {/* The padding keeps letters like g and y from being cut off by the mask. */}
            <span className="-mb-[0.15em] inline-block overflow-hidden pb-[0.15em] align-bottom">
              <motion.span variants={wordVariants} className="inline-block">
                {word}
              </motion.span>
            </span>
          </Fragment>
        ))}
      </motion.span>
    </span>
  )
}
