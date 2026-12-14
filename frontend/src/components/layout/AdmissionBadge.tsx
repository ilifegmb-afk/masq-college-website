import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { TargetAndTransition } from 'motion/react'
import { FiArrowRight, FiX } from 'react-icons/fi'
import { useLocation } from 'react-router'
import { AppLink } from '@/components/ui'
import { usePrefersReducedMotion, useScrollingDown, useSplashGone } from '@/hooks'
import { cn, easeSmooth } from '@/lib'
import type { AdmissionBadgeContent } from '@/types/navigation'

/** Remembers, for the rest of the visit (this browser tab), that the visitor tucked the owl away. */
const CLOSED_KEY = 'admission-badge-closed'

function wasClosed() {
  try {
    return sessionStorage.getItem(CLOSED_KEY) === '1'
  } catch {
    return false
  }
}

function rememberClosed(closed: boolean) {
  try {
    if (closed) sessionStorage.setItem(CLOSED_KEY, '1')
    else sessionStorage.removeItem(CLOSED_KEY)
  } catch {
    // Storage can be blocked (private mode); the owl then simply stands up again on the next page load.
  }
}

/**
 * A pose of the whole owl: how far it has sunk (in % of its own height), its tilt, and its squash or stretch
 * (width, height). Every pose is written with the same three functions, so Motion can blend any two of them, and the
 * browser plays the blend on the graphics card. The owl scales from its feet (origin-bottom).
 */
const pose = (sink: number, tilt = 0, width = 1, height = 1) =>
  `translateY(${sink}%) rotate(${tilt}deg) scale(${width}, ${height})`

const STANDING = pose(0)
/** Sunk below the screen's bottom edge, so only its cap and eyes peek out. */
const PEEKING = pose(56)
/** Fully below the screen's edge: where it comes up from on page load. */
const BELOW = pose(100)

/** Closing, "duck and hide": a startled little hop with a tilt, a dive below the edge (squashing), then it peeks. */
const duck: TargetAndTransition = {
  opacity: 1,
  transform: [STANDING, pose(-9, -8), pose(64, 4, 1.08, 0.92), PEEKING],
  transition: { duration: 0.8, times: [0, 0.3, 0.72, 1], ease: ['easeOut', 'easeIn', 'easeOut'] },
}

/** Opening, "crouch and leap": it sinks a little to gather itself, leaps up stretched, lands with a squash and settles. */
const leap: TargetAndTransition = {
  opacity: 1,
  transform: [PEEKING, pose(63, 0, 1.1, 0.9), pose(-16, -3, 0.94, 1.08), pose(3, 2, 1.05, 0.95), STANDING],
  transition: { duration: 0.9, times: [0, 0.18, 0.55, 0.8, 1], ease: ['easeOut', 'easeOut', 'easeIn', 'easeOut'] },
}

/**
 * A cartoon owl graduate holding an "Admissions open" sign, fixed in the bottom-left corner of every page except
 * the Admissions pages. It bobs gently, blinks now and then and its cap's tassel swings. On hover it gives a happy
 * wiggle and an "Apply Now" speech bubble pops up.
 *
 * The round × on its cap's corner tucks it away: the owl gives a startled hop and ducks below the screen's bottom edge,
 * leaving just its cap and eyes peeking out (still blinking). Hovering the peeking owl lifts it a little; a click
 * makes it crouch and leap back up, and the "Apply Now" bubble pops up for a moment as it lands. A tucked-away owl
 * stays tucked away for the rest of the visit. With reduced motion nothing moves: the owl fades between its places.
 *
 * On phones it is smaller, and it gets out of the way while the visitor reads down the page: scrolling down, it sinks
 * to the same peek (its × fading away), and scrolling back up, it rises again.
 *
 * Smoothness: the owl is on screen on every page, so its motion must cost next to nothing. Every moving part (the
 * whole owl for the bob, its ground shadow, the eyelids, the tassel) is an ordinary page element that the graphics
 * card animates on its own. Animating parts inside an SVG instead makes the browser restyle and repaint on every
 * frame, which made the whole page stutter. The hop, duck and leap animate one `transform` string for the same reason.
 */
export function AdmissionBadge({ content }: { content: AdmissionBadgeContent }) {
  const { pathname } = useLocation()
  const splashGone = useSplashGone()
  const reducedMotion = usePrefersReducedMotion()
  const [closed, setClosed] = useState(wasClosed)
  // After the visitor has closed or opened it once, it moves straight away (not after the page's opening delay).
  const [touched, setTouched] = useState(false)
  // The "Apply Now" bubble: normally on hover, but kept away while the owl leaps back up (the pointer is still on it
  // after the click) and then shown by itself for a moment as it lands.
  const [bubble, setBubble] = useState<'hover' | 'hidden' | 'shown'>('hover')
  const boxRef = useRef<HTMLDivElement>(null)
  // Phones only (the max-md: classes below): sunk to a peek while the visitor scrolls down. A tucked-away owl already peeks.
  const tucked = useScrollingDown() && !closed

  // Not needed on the Admissions pages themselves.
  const hidden = pathname.startsWith('/admissions')

  // Coming back from the Admissions pages, it pops up again like on page load, rather than replaying its last duck
  // or leap. (React's way to reset state when something changes: during render, not in an effect.)
  const [wasHidden, setWasHidden] = useState(hidden)
  if (hidden !== wasHidden) {
    setWasHidden(hidden)
    if (hidden) setTouched(false)
  }

  const toggle = (next: boolean) => {
    setClosed(next)
    setTouched(true)
    rememberClosed(next)
    if (!next) setBubble('hidden')
  }

  // Keyboard users carry on from the peeking owl after closing, and from the owl's link after opening it again.
  useEffect(() => {
    if (!touched) return
    boxRef.current?.querySelector<HTMLElement>(closed ? '[data-owl-peek]' : 'a')?.focus()
  }, [closed, touched])

  // The greeting bubble, as the owl lands from its leap; then back to showing on hover.
  useEffect(() => {
    if (bubble === 'hover') return
    const next = window.setTimeout(() => setBubble(bubble === 'hidden' ? 'shown' : 'hover'), bubble === 'hidden' ? 800 : 2500)
    return () => window.clearTimeout(next)
  }, [bubble])

  const rest = closed ? PEEKING : STANDING
  let animate: TargetAndTransition
  if (reducedMotion) {
    // Fade out, move while unseen, fade back in.
    animate = touched
      ? { opacity: [1, 0, 1], transform: rest, transition: { opacity: { duration: 0.4 }, transform: { duration: 0, delay: 0.2 } } }
      : { opacity: 1, transform: rest, transition: { duration: 0.4, delay: 1 } }
  } else if (!touched) {
    // On page load it pops up from below the screen's edge (to standing, or to peeking if it was tucked away).
    animate = { opacity: 1, transform: rest, transition: { type: 'spring', bounce: 0.45, duration: 1, delay: 1 } }
  } else {
    animate = closed ? duck : leap
  }

  return (
    <AnimatePresence>
      {splashGone && !hidden && (
        <motion.div
          key="admission-mascot"
          ref={boxRef}
          initial={{ opacity: 0, transform: reducedMotion ? rest : BELOW }}
          animate={animate}
          exit={{ opacity: 0, transform: reducedMotion ? rest : pose(closed ? 100 : 35), transition: { duration: 0.2 } }}
          // The sink while scrolling is the CSS `translate` property, which adds to the pose Motion sets in `transform`.
          className={cn(
            'fixed bottom-3 left-3 z-30 origin-bottom transition-[translate] duration-500 ease-smooth sm:bottom-4 sm:left-5',
            tucked && 'max-md:translate-y-[56%]',
          )}
        >
          {closed ? (
            // Peeking over the screen's edge: a click brings it back up (no link to follow while it hides).
            <button
              type="button"
              data-owl-peek
              onClick={() => toggle(false)}
              aria-label={`Show ${content.title}${content.subtitle ? ` ${content.subtitle}` : ''}`}
              title={content.title}
              className="group/owl block w-20 cursor-pointer rounded-2xl transition-[translate] duration-300 ease-smooth hover:-translate-y-3 focus-visible:-translate-y-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary md:w-28"
            >
              <OwlFigure content={content} />
            </button>
          ) : (
            <>
              <AppLink
                href={content.href}
                aria-label={`${content.title} ${content.subtitle ?? ''}. ${content.label}`}
                className="group/owl peer block w-20 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary md:w-28"
              >
                <OwlFigure content={content} />
              </AppLink>

              {/* "Apply Now" speech bubble beside its face, on hover or keyboard focus (phones have no hover, a tap goes
                  straight to the page), and for a moment after the owl leaps back up. */}
              <span
                aria-hidden
                className={cn(
                  'pointer-events-none absolute bottom-14 left-[85%] hidden origin-bottom-left items-center gap-1.5 whitespace-nowrap rounded-2xl rounded-bl-sm bg-white px-3.5 py-2 text-sm font-semibold text-primary shadow-lg ring-1 ring-primary/10 transition duration-300 ease-smooth sm:flex',
                  bubble === 'shown' && 'scale-100 opacity-100',
                  bubble === 'hidden' && 'scale-75 opacity-0',
                  bubble === 'hover' &&
                    'scale-75 opacity-0 peer-hover:scale-100 peer-hover:opacity-100 peer-focus-visible:scale-100 peer-focus-visible:opacity-100',
                )}
              >
                {content.label}
                <FiArrowRight />
              </span>
            </>
          )}

          {/* The × on the cap's corner, outside the link (a button cannot sit inside one). It pops in once the owl
              is standing and shrinks away first when the owl ducks. The wrapper fades it while the owl sinks on a
              phone (Motion sets the button's own opacity); the button is still placed by the owl's box. */}
          <div className={cn('transition-opacity duration-300', tucked && 'max-md:pointer-events-none max-md:opacity-0')}>
            <AnimatePresence>
              {!closed && (
                <motion.button
                  key="owl-close"
                  type="button"
                  onClick={() => toggle(true)}
                  aria-label={`Hide ${content.title}`}
                  initial={{ opacity: 0, transform: 'scale(0.3)' }}
                  animate={{
                    opacity: 1,
                    transform: 'scale(1)',
                    transition: { duration: 0.35, ease: easeSmooth, delay: touched ? 0.75 : 1.6 },
                  }}
                  exit={{ opacity: 0, transform: 'scale(0.3)', transition: { duration: 0.15 } }}
                  className="absolute -top-1 -right-1 flex size-6 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-sm text-heading shadow-md transition-[rotate,color,background-color,border-color] duration-300 ease-smooth hover:rotate-90 hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <FiX aria-hidden />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/**
 * The owl with its ground shadow. The happy wiggle on hover is on the outer wrapper; the gentle bob on the one inside
 * it, with the shadow on the ground below, which shrinks and fades as the owl rises.
 */
function OwlFigure({ content }: { content: AdmissionBadgeContent }) {
  return (
    <span className="relative block origin-bottom motion-safe:group-hover/owl:animate-mascot-wiggle">
      <span
        aria-hidden
        className="absolute bottom-0 left-1/2 h-[6%] w-[52%] -translate-x-1/2 rounded-[50%] bg-heading/15 motion-safe:animate-mascot-shadow"
      />
      <span className="block motion-safe:animate-mascot-bob">
        <OwlMascot title={content.title} subtitle={content.subtitle} />
      </span>
    </span>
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
