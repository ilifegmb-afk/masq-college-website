import { Fragment, useRef } from 'react'
import { motion, useInView } from 'motion/react'
import { useSplashGone } from '@/hooks'
import { easeSmooth } from '@/lib'
import { Container } from './Container'
import { Marquee } from './Marquee'
import { TextReveal } from './TextReveal'

interface SectionDividerProps {
  /** The heading of the section that follows, centred above the ribbon. */
  title: string
  /** A short line under the title. */
  subtitle?: string
  /** Words that scroll along the ribbon, e.g. the disciplines: Science, Commerce, ... */
  items: string[]
}

/**
 * A heading that doubles as a break between sections: the title and a line of text, centred, then a full-width
 * ribbon on the brand gradient, tilted a little, with the `items` scrolling along it without end, separated by
 * graduation caps whose tassels swing (like the cap of the Admissions owl). When it scrolls into view the title's
 * words rise into place and the ribbon swings in from flat. The scrolling and the tassels are CSS animations of
 * transforms, run by the browser on the graphics card, so they cost nothing on the main thread. With reduced motion
 * the ribbon and the tassels hold still.
 */
export function SectionDivider({ title, subtitle, items }: SectionDividerProps) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const show = useSplashGone() && seen

  return (
    <div ref={ref} className="overflow-x-clip pt-4">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl sm:text-4xl">
            <TextReveal text={title} />
          </h2>
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, transform: 'translateY(8px)' }}
              animate={show ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
              transition={{ duration: 0.6, delay: 0.3, ease: easeSmooth }}
              className="mt-3"
            >
              {subtitle}
            </motion.p>
          )}
        </div>
      </Container>

      {/* The ribbon: wider than the window so its tilted ends never show; it swings in from flat. */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0, transform: 'rotate(0deg) scaleX(0.96)' }}
        animate={show ? { opacity: 1, transform: 'rotate(-2deg) scaleX(1)' } : undefined}
        transition={{ duration: 0.9, delay: 0.2, ease: easeSmooth }}
        className="relative -mx-[5vw] mt-10 mb-6 bg-linear-to-r from-primary via-[color-mix(in_oklab,var(--color-primary)_50%,var(--color-secondary))] to-secondary py-1 shadow-xl shadow-primary/25"
      >
        {/* A thin light line along each edge, like the stitching on a ribbon. */}
        <span className="absolute inset-x-0 top-1.5 h-px bg-white/25" />
        <span className="absolute inset-x-0 bottom-1.5 h-px bg-white/25" />
        <Marquee repeat={3} reducedMotion="scroll" className="py-3 [--duration:38s] [--gap:0rem]">
          {items.map((item, index) => (
            <Fragment key={item}>
              <span className="px-6 text-lg font-bold uppercase tracking-[0.18em] whitespace-nowrap text-white sm:px-8 sm:text-xl">
                {item}
              </span>
              <GraduationCap delay={index * -0.45} />
            </Fragment>
          ))}
        </Marquee>
      </motion.div>
    </div>
  )
}

/**
 * A mortarboard drawn like the Admissions owl's cap: a white board and band, a gold button, and a gold tassel that
 * swings around its knot (the owl's own mascot-tassel animation). The tassel is a second SVG laid exactly over the
 * cap (same viewBox) in its own element, so the swing runs on the graphics card. The knot sits at (106, 36) in the
 * 92 x 48 box starting at (24, 18): 89.13% across, 37.5% down.
 */
function GraduationCap({ delay }: { delay: number }) {
  return (
    <span aria-hidden className="relative block h-[1.125rem] w-[2.15rem] shrink-0 sm:h-5 sm:w-[2.4rem]">
      <svg viewBox="24 18 92 48" className="block h-full w-full overflow-visible">
        <path d="M50 44 h40 v10 q-20 6 -40 0 z" fill="#e6ebff" />
        <polygon points="70,20 114,34 70,48 26,34" fill="#ffffff" />
        <polygon points="70,23.5 106,34 70,44.5 34,34" fill="#eef1ff" />
        <circle cx="70" cy="34" r="2.6" fill="#f5c542" />
        <path d="M70 34 L106 36" stroke="#f5c542" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span
        className="absolute inset-0 origin-[89.13%_37.5%] motion-safe:animate-mascot-tassel"
        style={{ animationDelay: `${delay}s` }}
      >
        <svg viewBox="24 18 92 48" className="block h-full w-full overflow-visible">
          <path d="M106 36 V54" stroke="#f5c542" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="103" y="52" width="6" height="11" rx="2" fill="#f5c542" />
        </svg>
      </span>
    </span>
  )
}
