import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FiArrowUpRight, FiX } from 'react-icons/fi'
import { AppLink } from '@/components/ui'
import { useScrollingDown, useSplashGone } from '@/hooks'
import { cn, easeSmooth } from '@/lib'
import type { LiveBadgeContent } from '@/types/navigation'

/** Delays that make the three sound bars move out of step. */
const BAR_DELAYS = ['0s', '0.35s', '0.7s']

/** Remembers, for the rest of the visit (this browser tab), which live title the visitor closed. */
const CLOSED_KEY = 'live-badge-closed'

function wasClosed(title: string) {
  try {
    return sessionStorage.getItem(CLOSED_KEY) === title
  } catch {
    return false
  }
}

function rememberClosed(title: string, closed: boolean) {
  try {
    if (closed) sessionStorage.setItem(CLOSED_KEY, title)
    else sessionStorage.removeItem(CLOSED_KEY)
  } catch {
    // Storage can be blocked (private mode); the card then simply comes back on the next visit.
  }
}

/** The card and the tab slide in quickly and settle gently, and leave by speeding up off the screen's edge. */
const slideIn = { duration: 0.55, ease: easeSmooth }
const slideOut = { duration: 0.3, ease: [0.4, 0, 1, 1] as const }

/**
 * A floating "Live now" card in the bottom-right corner, above the back-to-top button. A clean white card with a thin
 * border and a soft shadow: a red "on air" tile with moving sound bars and spreading rings, the title and its place, and a round arrow.
 * It links to what is on right now.
 *
 * The round × on its corner closes it: the card slides off to the right and a small red tab with just the moving sound
 * bars (no text) slides in at the screen's edge in its place. The tab brings the card back the same way. A closed card stays closed for the rest of the
 * visit, until something else goes live.
 *
 * On phones the card would cover too much of the page, so a small red pill docked at the screen's right edge stands
 * in for it: the moving bars and "Live now", linking straight to what is live. At first it also shows the title; once
 * the visitor starts scrolling down it shrinks to just the label. Its own round × (on its top-left corner, as the right
 * side sits against the screen's edge) closes it: it drops away and a small red tab with just the moving bars rises in
 * its place, bringing the pill back when tapped. Both fade away while the visitor scrolls down and come back when they
 * scroll up.
 *
 * Smoothness: it is on screen on every page, so only compositor-friendly properties move (transform and opacity).
 * With reduced motion the bars and rings stand still, and the card and tab fade instead of sliding.
 */
export function LiveBadge({ content }: { content: LiveBadgeContent }) {
  const splashGone = useSplashGone()
  const scrollingDown = useScrollingDown()
  // The phone pill shows the title until the visitor first scrolls down (not on a timer: on a first visit the
  // announcement popup covers the page for a while), then stays shrunk to the label for the rest of the visit.
  const [titleShown, setTitleShown] = useState(true)
  if (titleShown && scrollingDown) setTitleShown(false)
  const [closed, setClosed] = useState(() => wasClosed(content.title))
  // After the visitor has closed or opened it once, things come in straight away (not after the page's opening delay).
  const [touched, setTouched] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const tabRef = useRef<HTMLButtonElement>(null)
  const pillRef = useRef<HTMLDivElement>(null)
  const phoneTabRef = useRef<HTMLButtonElement>(null)

  const toggle = (next: boolean) => {
    setClosed(next)
    setTouched(true)
    rememberClosed(content.title, next)
  }

  // Keyboard users carry on from the tab after closing, and from the card after opening it again. Only the desktop or
  // the phone one of each is on screen, and focusing a hidden one does nothing, so both are tried.
  useEffect(() => {
    if (!touched) return
    if (closed) {
      tabRef.current?.focus()
      phoneTabRef.current?.focus()
    } else {
      cardRef.current?.querySelector('a')?.focus()
      pillRef.current?.querySelector('a')?.focus()
    }
  }, [closed, touched])

  const delay = touched ? 0.15 : 1.4

  return (
    <AnimatePresence>
      {splashGone && !closed && (
        <motion.div
          key="live-card"
          ref={cardRef}
          initial={touched ? { opacity: 0, x: '120%' } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, x: 0, y: 0, transition: { ...slideIn, delay } }}
          exit={{ opacity: 0, x: '120%', transition: slideOut }}
          // Bottom-right corner, above the back-to-top button (bottom-6, 48px tall). Phones get the pill instead.
          className="fixed right-3 bottom-24 z-30 max-md:hidden sm:right-6"
        >
          <AppLink
            href={content.href}
            aria-label={`${content.label}: ${content.title}${content.subtitle ? `, ${content.subtitle}` : ''}. ${content.cta}`}
            className="group relative flex w-56 items-center gap-3 overflow-hidden rounded-2xl border border-line bg-white py-2.5 pr-2.5 pl-3 shadow-[0_12px_32px_-12px_rgb(15_23_42/0.35)] transition duration-300 ease-smooth hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-14px_rgb(15_23_42/0.4)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:w-60"
          >
            {/* A thin red bar down the left edge, and a faint red glow in the corner. */}
            <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-linear-to-b from-red-500 to-rose-600" />
            <span aria-hidden className="pointer-events-none absolute -top-8 -right-8 size-24 rounded-full bg-red-500/10 blur-xl" />

            {/* A red "on air" tile: two rings spreading out from three moving sound bars. */}
            <span className="relative flex size-11 shrink-0 items-center justify-center">
              <span aria-hidden className="absolute inset-0 rounded-xl bg-red-500/40 motion-safe:animate-pulse-ring" />
              <span
                aria-hidden
                style={{ animationDelay: '1.2s' }}
                className="absolute inset-0 rounded-xl bg-red-500/30 motion-safe:animate-pulse-ring"
              />
              <span className="relative flex size-11 items-center justify-center rounded-xl bg-linear-to-br from-red-500 to-rose-600 shadow-md shadow-red-600/30">
                <SoundBars />
              </span>
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-[0.62rem] leading-none font-bold tracking-[0.18em] text-red-600 uppercase">{content.label}</span>
              <span className="mt-1.5 block truncate text-sm leading-tight font-semibold text-heading">{content.title}</span>
              {content.subtitle && <span className="mt-0.5 block truncate text-xs text-body">{content.subtitle}</span>}
            </span>

            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-heading text-white transition-colors group-hover:bg-red-600">
              <FiArrowUpRight aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </AppLink>

          {/* Outside the link (a button cannot sit inside one), on the card's top-right corner. */}
          <button
            type="button"
            onClick={() => toggle(true)}
            aria-label={`Close ${content.label}`}
            className="absolute -top-2 -right-2 flex size-6 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-sm text-heading shadow-md transition duration-300 ease-smooth hover:rotate-90 hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <FiX aria-hidden />
          </button>
        </motion.div>
      )}

      {splashGone && closed && (
        <motion.button
          key="live-tab"
          ref={tabRef}
          type="button"
          onClick={() => toggle(false)}
          aria-label={`Show ${content.label}: ${content.title}`}
          title={content.title}
          initial={{ opacity: 0, x: '100%' }}
          animate={{ opacity: 1, x: 0, transition: { ...slideIn, delay: touched ? 0.2 : 1.4 } }}
          exit={{ opacity: 0, x: '100%', transition: slideOut }}
          // Docked to the screen's right edge, level with the card. Part of its right side sits off screen; on hover it
          // slides out a little further, inviting a click.
          className="fixed right-0 bottom-24 z-30 flex translate-x-2 cursor-pointer max-md:hidden items-center rounded-l-xl bg-linear-to-br from-red-500 to-rose-600 py-3 pr-5 pl-3 text-white shadow-[0_12px_28px_-10px_rgb(220_38_38/0.6)] transition-[translate] duration-300 ease-smooth hover:translate-x-0 focus-visible:translate-x-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <SoundBars />
        </motion.button>
      )}

      {splashGone && !closed && (
        <motion.div
          key="live-pill"
          ref={pillRef}
          // Phones only. It never moves past the screen's edge (it rises in, and drops away, a little): on iPhones a
          // fixed element out past the right edge lets the whole page scroll sideways.
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0, transition: { ...slideIn, delay } }}
          exit={{ opacity: 0, y: 16, transition: slideOut }}
          // Docked to the right edge just above the back-to-top button (bottom-6, 48px tall).
          className="fixed right-0 bottom-21 z-30 md:hidden"
        >
          {/* While the visitor scrolls down the pill and its × fade and drop a little, out of the way (own box: Motion
              sets the outer box's opacity). Invisible once faded, so they cannot be tapped or tabbed to. */}
          <div
            className={cn(
              'relative transition-[translate,opacity,visibility] duration-300 ease-smooth',
              scrollingDown && 'invisible translate-y-3 opacity-0',
            )}
          >
            <AppLink
              href={content.href}
              aria-label={`${content.label}: ${content.title}${content.subtitle ? `, ${content.subtitle}` : ''}. ${content.cta}`}
              className="flex items-center rounded-l-full bg-linear-to-br from-red-500 to-rose-600 py-2 pr-3 pl-3.5 text-white shadow-[0_12px_28px_-10px_rgb(220_38_38/0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <SoundBars />
              <span className="ml-2 text-[0.65rem] leading-none font-bold tracking-[0.16em] whitespace-nowrap uppercase">{content.label}</span>
              <motion.span
                initial={false}
                animate={titleShown ? { width: 'auto', opacity: 1 } : { width: 0, opacity: 0 }}
                transition={{ duration: 0.5, ease: easeSmooth }}
                className="overflow-hidden"
              >
                <span className="block max-w-44 truncate border-l border-white/35 ml-2 pl-2 text-xs leading-none font-medium">
                  {content.title}
                </span>
              </motion.span>
            </AppLink>

            {/* Outside the link (a button cannot sit inside one), on the pill's top-left corner: its right side sits
                against the screen's edge. */}
            <button
              type="button"
              onClick={() => toggle(true)}
              aria-label={`Close ${content.label}`}
              className="absolute -top-2.5 -left-2.5 flex size-6 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-sm text-heading shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <FiX aria-hidden />
            </button>
          </div>
        </motion.div>
      )}

      {splashGone && closed && (
        <motion.div
          key="live-phone-tab"
          // Phones only, in the pill's place; like the pill it rises in rather than sliding past the screen's edge.
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0, transition: { ...slideIn, delay: touched ? 0.2 : 1.4 } }}
          exit={{ opacity: 0, y: 16, transition: slideOut }}
          className="fixed right-0 bottom-21 z-30 md:hidden"
        >
          <button
            ref={phoneTabRef}
            type="button"
            onClick={() => toggle(false)}
            aria-label={`Show ${content.label}: ${content.title}`}
            className={cn(
              'flex cursor-pointer items-center rounded-l-full bg-linear-to-br from-red-500 to-rose-600 py-2 pr-3 pl-3.5 text-white shadow-[0_12px_28px_-10px_rgb(220_38_38/0.6)] transition-[translate,opacity,visibility] duration-300 ease-smooth focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              scrollingDown && 'invisible translate-y-3 opacity-0',
            )}
          >
            <SoundBars />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Three white bars moving out of step, like a sound meter. */
function SoundBars() {
  return (
    <span aria-hidden className="flex h-4 items-center gap-[3px]">
      {BAR_DELAYS.map((delay) => (
        <span key={delay} style={{ animationDelay: delay }} className="h-full w-[3px] rounded-full bg-white motion-safe:animate-live-bar" />
      ))}
    </span>
  )
}
