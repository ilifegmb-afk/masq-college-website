import { useId } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FiArrowRight } from 'react-icons/fi'
import { useLocation } from 'react-router'
import { AppLink } from '@/components/ui'
import { useSplashGone } from '@/hooks'
import type { AdmissionBadgeContent } from '@/types/navigation'

/**
 * A cartoon owl graduate holding an "Admissions open" sign, fixed in the bottom-left corner of every page except
 * the Admissions pages. It bobs gently, blinks now and then and its cap's tassel swings. On hover it gives a happy
 * wiggle and an "Apply Now" speech bubble pops up. With reduced motion it stays still.
 *
 * Smoothness: the owl is on screen on every page, so its motion must cost next to nothing. Every moving part (the
 * whole owl for the bob, its ground shadow, the eyelids, the tassel) is an ordinary page element that the graphics
 * card animates on its own. Animating parts inside an SVG instead makes the browser restyle and repaint on every
 * frame, which made the whole page stutter.
 */
export function AdmissionBadge({ content }: { content: AdmissionBadgeContent }) {
  const { pathname } = useLocation()
  const splashGone = useSplashGone()

  // Not needed on the Admissions pages themselves.
  const hidden = pathname.startsWith('/admissions')

  return (
    <AnimatePresence>
      {splashGone && !hidden && (
        <motion.div
          key="admission-mascot"
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0, transition: { type: 'spring', bounce: 0.45, duration: 1, delay: 1 } }}
          exit={{ opacity: 0, y: 40, transition: { duration: 0.2 } }}
          className="group fixed bottom-3 left-3 z-30 sm:bottom-4 sm:left-5"
        >
          <AppLink
            href={content.href}
            aria-label={`${content.title} ${content.subtitle ?? ''}. ${content.label}`}
            className="block w-24 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:w-28"
          >
            {/* The happy wiggle on hover is on this wrapper; the gentle bob on the one inside it, with the shadow on
                the ground below, which shrinks and fades as the owl rises. */}
            <span className="relative block origin-bottom motion-safe:group-hover:animate-mascot-wiggle">
              <span
                aria-hidden
                className="absolute bottom-0 left-1/2 h-[6%] w-[52%] -translate-x-1/2 rounded-[50%] bg-heading/15 motion-safe:animate-mascot-shadow"
              />
              <span className="block motion-safe:animate-mascot-bob">
                <OwlMascot title={content.title} subtitle={content.subtitle} />
              </span>
            </span>
          </AppLink>

          {/* "Apply Now" speech bubble on hover (phones have no hover, a tap goes straight to the page). */}
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-24 left-[85%] hidden origin-bottom-left scale-75 items-center gap-1.5 whitespace-nowrap rounded-2xl rounded-bl-sm bg-white px-3.5 py-2 text-sm font-semibold text-primary opacity-0 shadow-lg ring-1 ring-primary/10 transition duration-300 ease-smooth group-hover:scale-100 group-hover:opacity-100 sm:flex"
          >
            {content.label}
            <FiArrowRight />
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/**
 * The owl, drawn for this site in its brand colours: a blue-to-purple body, a mortarboard with a gold tassel and a
 * white sign held in its wings. The eyelids and the tassel are drawn in two extra SVGs laid exactly over the main
 * one (same viewBox and size), each in its own element that the browser animates on the graphics card: the eyelids
 * close by scaling down to their top edge (y 62.5 of 172), the tassel swings around its knot (106, 36).
 */
function OwlMascot({ title, subtitle }: { title: string; subtitle?: string }) {
  const id = useId()
  const bodyFill = `${id}-body`

  return (
    <span className="relative block">
      <svg viewBox="0 0 140 172" aria-hidden className="block h-auto w-full overflow-visible font-sans">
        <defs>
          <linearGradient id={bodyFill} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2f57ef" />
            <stop offset="100%" stopColor="#b966e7" />
          </linearGradient>
        </defs>

        {/* The ground shadow is drawn outside the SVG (see AdmissionBadge), so the bob can move the whole drawing. */}
        <g>
          {/* Ear tufts */}
          <polygon points="36,58 42,34 58,50" fill="#2445c9" />
          <polygon points="104,58 98,34 82,50" fill="#2445c9" />

          {/* Body and belly */}
          <ellipse cx="70" cy="96" rx="42" ry="48" fill={`url(#${bodyFill})`} />
          <ellipse cx="70" cy="110" rx="27" ry="30" fill="#eef1ff" />
          <path d="M58 104 q4 4 8 0 M74 104 q4 4 8 0 M64 116 q4 4 8 0" stroke="#2f57ef" strokeOpacity="0.25" strokeWidth="2" fill="none" strokeLinecap="round" />

          {/* Eyes (the eyelids that close for a blink are laid over the drawing, see below) */}
          <circle cx="54" cy="78" r="15" fill="#fff" />
          <circle cx="86" cy="78" r="15" fill="#fff" />
          <circle cx="56" cy="80" r="7.5" fill="#192335" />
          <circle cx="88" cy="80" r="7.5" fill="#192335" />
          <circle cx="58.5" cy="77" r="2.6" fill="#fff" />
          <circle cx="90.5" cy="77" r="2.6" fill="#fff" />

          {/* Beak */}
          <polygon points="64,90 76,90 70,100" fill="#f5a524" />

          {/* Mortarboard: the band, the flat top and the button (the swinging tassel is laid over the drawing) */}
          <path d="M50 44 h40 v10 q-20 6 -40 0 z" fill="#192335" />
          <polygon points="70,20 114,34 70,48 26,34" fill="#192335" />
          <polygon points="70,23 107,34 70,45 33,34" fill="#26324a" />
          <circle cx="70" cy="34" r="2.6" fill="#f5c542" />
          <path d="M70 34 L106 36" stroke="#f5c542" strokeWidth="1.8" strokeLinecap="round" />

          {/* Wings */}
          <ellipse cx="31" cy="104" rx="11" ry="24" fill="#2445c9" transform="rotate(14 31 104)" />
          <ellipse cx="109" cy="104" rx="11" ry="24" fill="#7a4fdc" transform="rotate(-14 109 104)" />

          {/* The sign, held up in front by the wing tips */}
          <rect x="18" y="118" width="104" height="42" rx="10" fill="#fff" className="drop-shadow-md" />
          <rect x="18" y="118" width="104" height="5" rx="2.5" fill="#2f57ef" opacity="0.9" />
          <text x="70" y="137" textAnchor="middle" className="fill-heading text-[11px] font-extrabold uppercase" textLength="88" lengthAdjust="spacingAndGlyphs">
            {title}
          </text>
          {subtitle && (
            <text x="70" y="152" textAnchor="middle" className="fill-primary text-[11px] font-bold tracking-wider">
              {subtitle}
            </text>
          )}
          <circle cx="22" cy="124" r="7" fill="#2445c9" />
          <circle cx="118" cy="124" r="7" fill="#7a4fdc" />
        </g>
      </svg>

      {/* The eyelids: hidden (squashed to their top edge), closing now and then for a blink. */}
      <span className="absolute inset-0 origin-[50%_36.34%] scale-y-0 motion-safe:animate-mascot-blink">
        <svg viewBox="0 0 140 172" className="block h-full w-full overflow-visible">
          <circle cx="54" cy="78" r="15.5" fill="#3a5df0" />
          <circle cx="86" cy="78" r="15.5" fill="#3a5df0" />
        </svg>
      </span>

      {/* The tassel, swinging around its knot on the cap. */}
      <span className="absolute inset-0 origin-[75.71%_20.93%] motion-safe:animate-mascot-tassel">
        <svg viewBox="0 0 140 172" className="block h-full w-full overflow-visible">
          <path d="M106 36 V54" stroke="#f5c542" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="103" y="52" width="6" height="11" rx="2" fill="#f5c542" />
        </svg>
      </span>
    </span>
  )
}
