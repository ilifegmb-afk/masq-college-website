import { useEffect, useId, useRef, useState } from 'react'
import { motion, stagger, useInView } from 'motion/react'
import type { Variants } from 'motion/react'
import { BlurFade, Section } from '@/components/ui'
import { usePrefersReducedMotion, useSplashGone } from '@/hooks'
import { cn, easeSmooth, pillSpring } from '@/lib'
import type { Partner, PartnersContent } from '@/types/home'

/** How long the highlight rests on each partner before moving to the next. */
const SPOTLIGHT_MS = 2200
/** How many words at the end of the title are painted in the flowing brand gradient. */
const GRADIENT_WORDS = 3

/*
 * The moving parts below animate `opacity` and whole `transform` strings only (no blur, no separate x / y), so the
 * browser runs them on the graphics card instead of Motion moving each word or letter in JavaScript on every frame.
 * MotionConfig's reduced-motion setting does not cover `transform` strings, so `still` is checked here instead.
 */

/** A title word fading in as it rises. */
const titleWord: Variants = {
  hidden: { opacity: 0, transform: 'translateY(18px)' },
  shown: { opacity: 1, transform: 'translateY(0px)', transition: { duration: 0.45, ease: easeSmooth } },
}

/** The same with reduced motion: a fade only. */
const stillTitleWord: Variants = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: 0.45, ease: easeSmooth } },
}

/** A letter of the highlighted partner's name hopping once, one after another, so a wave runs along the name. */
const letter: Variants = {
  rest: { transform: 'translateY(0px)' },
  wave: {
    transform: ['translateY(0px)', 'translateY(-5px)', 'translateY(0px)'],
    transition: { duration: 0.45, ease: 'easeInOut' },
  },
}

/**
 * The affiliations and partners. The title's words rise into place one by one, ending in the brand gradient, which
 * keeps flowing. Below it a gradient highlight glides from partner to partner, sending a wave through each name; the
 * pointer or keyboard can take it over. With reduced motion everything holds still.
 */
export function PartnersSection({ content }: { content: PartnersContent }) {
  const { title, items } = content
  const ref = useRef<HTMLDivElement>(null)
  const onScreen = useInView(ref)
  const still = usePrefersReducedMotion()
  const highlightId = useId()

  const [turn, setTurn] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const active = chosen ?? (still ? null : turn % Math.max(1, items.length))

  useEffect(() => {
    if (!onScreen || still || chosen !== null) return
    const timer = window.setInterval(() => setTurn((value) => value + 1), SPOTLIGHT_MS)
    return () => window.clearInterval(timer)
  }, [onScreen, still, chosen])

  // The highlight carries on from the partner the visitor left it on.
  const release = () => {
    if (chosen !== null) setTurn(chosen)
    setChosen(null)
  }

  return (
    <Section>
      <div ref={ref} className="text-center">
        <FocusTitle text={title} still={still} flowing={onScreen} />

        <BlurFade delay={0.2}>
          {/* isolate: the highlight (layer 1) and the names (layer 2) stack only within this list. */}
          <ul onPointerLeave={release} className="isolate mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {items.map((partner, index) => (
              <li key={partner.id} onPointerEnter={() => setChosen(index)} onFocus={() => setChosen(index)} onBlur={release}>
                <PartnerMark partner={partner} active={index === active} still={still} highlightId={highlightId} />
              </li>
            ))}
          </ul>
        </BlurFade>
      </div>
    </Section>
  )
}

interface FocusTitleProps {
  text: string
  /** Reduced motion: the words fade in without rising. */
  still: boolean
  /** Whether the section is on screen. Off screen the gradient stops flowing, as it is repainted on every frame. */
  flowing: boolean
}

/** The section title, its words rising into place when it scrolls into view. */
function FocusTitle({ text, still, flowing }: FocusTitleProps) {
  const ref = useRef<HTMLHeadingElement>(null)
  const seen = useInView(ref, { once: true, margin: '-50px' })
  const splashGone = useSplashGone()
  const words = text.split(/\s+/).filter(Boolean)

  return (
    <h2 ref={ref} className="mx-auto max-w-3xl text-3xl text-balance sm:text-4xl">
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden
        initial="hidden"
        animate={splashGone && seen ? 'shown' : 'hidden'}
        transition={{ delayChildren: stagger(0.05) }}
      >
        {words.map((word, index) => (
          <span key={index}>
            {index > 0 && ' '}
            <motion.span variants={still ? stillTitleWord : titleWord} className="inline-block">
              <span
                className={cn(
                  'inline-block pb-1',
                  index >= words.length - GRADIENT_WORDS &&
                    'animate-gradient-flow bg-linear-to-r from-primary via-secondary to-primary bg-[length:200%_auto] bg-clip-text text-transparent motion-reduce:animate-none',
                  index >= words.length - GRADIENT_WORDS && !flowing && '[animation-play-state:paused]',
                )}
              >
                {word}
              </span>
            </motion.span>
          </span>
        ))}
      </motion.span>
    </h2>
  )
}

interface PartnerMarkProps {
  partner: Partner
  active: boolean
  still: boolean
  highlightId: string
}

/** Logo when one is provided, otherwise the partner's name; with the gliding highlight behind it when active. */
function PartnerMark({ partner, active, still, highlightId }: PartnerMarkProps) {
  const className = cn(
    'relative block rounded-full border px-6 py-3 text-sm font-semibold transition-colors duration-300 sm:text-base',
    active ? 'border-transparent' : 'border-line',
    active && !partner.logoUrl ? 'text-white' : 'text-heading',
  )

  const content = (
    <>
      {active && (
        <motion.span
          layoutId={highlightId}
          transition={still ? { duration: 0 } : pillSpring}
          aria-hidden
          className={cn(
            'absolute -inset-px z-1 rounded-full',
            // A logo keeps its own colours, so it only gets a soft tint behind it.
            partner.logoUrl
              ? 'bg-primary/10'
              : 'bg-linear-to-r from-primary to-secondary shadow-[0_12px_28px_-10px_rgb(47_87_239/0.6)]',
          )}
        />
      )}
      {partner.logoUrl ? (
        <img src={partner.logoUrl} alt={partner.name} loading="lazy" className="relative z-2 h-10 w-auto object-contain" />
      ) : (
        <span className="relative z-2">
          <span className="sr-only">{partner.name}</span>
          <motion.span
            aria-hidden
            initial="rest"
            animate={active && !still ? 'wave' : 'rest'}
            transition={{ delayChildren: stagger(0.025, { startDelay: 0.15 }) }}
            className="inline-block whitespace-pre"
          >
            {Array.from(partner.name).map((character, index) => (
              <motion.span key={index} variants={letter} className="inline-block">
                {character}
              </motion.span>
            ))}
          </motion.span>
        </span>
      )}
    </>
  )

  return partner.href ? (
    <a href={partner.href} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
    </a>
  ) : (
    <span className={className}>{content}</span>
  )
}
