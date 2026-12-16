import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AppLink } from '@/components/ui'
import { useAutoplay } from '@/hooks/useAutoplay'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import type { HeaderLogo } from '@/types/navigation'

/** How long each logo stays before the next one takes its place. */
const SHOW_MS = 2000

/**
 * Accreditation and ranking logos in the header, right after the college name, shown one at a time in the same spot (NIRF, then NAAC,
 * and round again), each linking to its page. It waits while the mouse or keyboard is on it. Visitors who prefer
 * less motion see them all side by side. On phones (smaller) and large screens.
 */
export function HeaderLogos({ logos }: { logos: HeaderLogo[] }) {
  const reducedMotion = usePrefersReducedMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const current = logos[index % logos.length]

  useAutoplay(() => setIndex((value) => (value + 1) % logos.length), SHOW_MS, !reducedMotion && !paused && logos.length > 1, index)

  if (!current) return null

  return (
    // On phones (small) and large screens; tablets leave the room to the name.
    <div className="hidden shrink-0 items-center gap-3 max-sm:flex lg:flex">
      {reducedMotion ? (
        logos.map((logo) => <LogoLink key={logo.href} logo={logo} />)
      ) : (
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          className="perspective-midrange"
        >
          {/* The old logo turns away before the new one turns in, like the two sides of a coin. */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.href}
              initial={{ rotateY: -90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: 90, opacity: 0 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
            >
              <LogoLink logo={current} />
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

/** One logo, or its name in a round badge while there is no logo file. All take the same space. */
function LogoLink({ logo }: { logo: HeaderLogo }) {
  return (
    <AppLink
      href={logo.href}
      aria-label={logo.label}
      className="flex h-18 w-18 items-center justify-center transition-transform hover:scale-105 max-sm:h-9 max-sm:w-9"
    >
      {logo.imageUrl ? (
        <img src={logo.imageUrl} alt="" className="max-h-full max-w-full object-contain" />
      ) : (
        <span className="flex h-full w-full items-center justify-center rounded-full border-2 border-primary/30 bg-white text-sm font-extrabold tracking-wide text-primary shadow-sm">
          {logo.label}
        </span>
      )}
    </AppLink>
  )
}
