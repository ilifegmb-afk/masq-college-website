import { Fragment, useRef } from 'react'
import { motion, stagger, useInView } from 'motion/react'
import type { Variants } from 'motion/react'
import { usePrefersReducedMotion, useSplashGone } from '@/hooks'
import { easeSmooth } from '@/lib'

interface TextRevealProps {
  text: string
  /** Wait until the text is scrolled into view (true), or play straight away (false, for the top of a page). */
  inView?: boolean
  /** Wait before starting, in seconds. */
  delay?: number
}

/** Seconds between one word starting to rise and the next. Titles that chain several TextReveals use it too. */
export const WORD_STAGGER_S = 0.03
/** Seconds one word takes to rise into place. */
export const WORD_RISE_S = 0.5

/**
 * Each word rises as one whole `transform` string (not Motion's separate `y`), so the browser runs it on the graphics
 * card instead of Motion moving every word in JavaScript on every frame. MotionConfig's reduced-motion setting does not
 * cover `transform` strings, so those visitors get `stillWordVariants` (see below).
 */
const wordVariants: Variants = {
  hidden: { transform: 'translateY(110%)' },
  shown: { transform: 'translateY(0%)', transition: { duration: WORD_RISE_S, ease: easeSmooth } },
}

/** With reduced motion the words are simply there. */
const stillWordVariants: Variants = { hidden: {}, shown: {} }

/**
 * Text whose words rise into place one after another, each from behind its own mask. Put it inside a
 * heading: <h2><TextReveal text={title} /></h2>. Screen readers get the whole text in one piece.
 * It waits for the loading screen to go, like BlurFade. With reduced motion the words are there from the start.
 */
export function TextReveal({ text, inView = true, delay = 0 }: TextRevealProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '-50px' })
  const splashGone = useSplashGone()
  const reducedMotion = usePrefersReducedMotion()
  const show = splashGone && (!inView || seen)
  const words = text.split(/\s+/).filter(Boolean)

  return (
    <span ref={ref}>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden
        initial="hidden"
        animate={show ? 'shown' : 'hidden'}
        transition={{ delayChildren: stagger(WORD_STAGGER_S, { startDelay: delay }) }}
      >
        {words.map((word, i) => (
          <Fragment key={i}>
            {i > 0 && ' '}
            {/* The padding keeps letters like g and y from being cut off by the mask. */}
            <span className="-mb-[0.15em] inline-block overflow-hidden pb-[0.15em] align-bottom">
              <motion.span variants={reducedMotion ? stillWordVariants : wordVariants} className="inline-block">
                {word}
              </motion.span>
            </span>
          </Fragment>
        ))}
      </motion.span>
    </span>
  )
}
