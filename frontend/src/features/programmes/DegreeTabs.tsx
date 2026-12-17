import { useRef } from 'react'
import { Link } from 'react-router'
import { motion } from 'motion/react'
import type { ScrollState } from '@/components/layout'
import { ScrollHint } from '@/components/ui'
import { useScrollHint } from '@/hooks'
import { cn, pillSpring } from '@/lib'
import type { Degree } from '@/types/academics'

interface DegreeTabsProps {
  degrees: Degree[]
  activeId: string
  /** Address of each tab (keeps the chosen category). Leave out to use buttons with onSelect instead. */
  hrefOf?: (degree: Degree) => string
  /** For tabs that switch the view in place, without changing the address. */
  onSelect?: (degree: Degree) => void
  /** Smaller tabs, for use inside a page section (e.g. a department's Programmes tab). */
  compact?: boolean
}

const keepScroll: ScrollState = { keepScroll: true }

/**
 * The levels of study as large tabs across the page: the short code big, the full name under it. A gradient bar
 * slides under the chosen one. Switching keeps the scroll position.
 */
export function DegreeTabs({ degrees, activeId, hrefOf, onSelect, compact = false }: DegreeTabsProps) {
  // When the tabs do not fit (phones) they scroll sideways: fade the edges with tabs past them and hint at the swipe.
  const rowRef = useRef<HTMLUListElement>(null)
  const { more, fade } = useScrollHint(rowRef)

  return (
    <nav aria-label="Level of study" className="relative border-b border-line">
      <ul ref={rowRef} style={fade} className="-mb-px flex gap-2 overflow-x-auto scrollbar-none sm:gap-8">
        {degrees.map((degree) => {
          const active = degree.id === activeId
          return (
            <li key={degree.id} className="shrink-0">
              {hrefOf ? (
                <Link to={hrefOf(degree)} state={keepScroll} aria-current={active ? 'page' : undefined} className="group relative block px-3 pt-2 pb-4 sm:px-1">
                <span
                  className={cn(
                    'block leading-none font-bold transition-colors duration-300',
                    compact ? 'text-lg sm:text-xl' : 'text-3xl sm:text-4xl',
                    active ? 'text-heading' : 'text-heading/25 group-hover:text-heading/60',
                  )}
                >
                  {degree.code}
                </span>
                <span
                  className={cn(
                    'block font-semibold uppercase transition-colors duration-300',
                    compact ? 'mt-1 text-[0.65rem] tracking-[0.1em]' : 'mt-1.5 text-xs tracking-[0.14em]',
                    active ? 'text-primary' : 'text-body/60 group-hover:text-body',
                  )}
                >
                  {degree.name}
                </span>
                {active && (
                  <motion.span
                    layoutId="programmes-degree-bar"
                    transition={pillSpring}
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-0.75 rounded-full bg-linear-to-r from-primary to-secondary"
                  />
                )}
                </Link>
              ) : (
                <button type="button" onClick={() => onSelect?.(degree)} aria-pressed={active} className="group relative block text-left px-3 pt-2 pb-4 sm:px-1">
                <span
                  className={cn(
                    'block leading-none font-bold transition-colors duration-300',
                    compact ? 'text-lg sm:text-xl' : 'text-3xl sm:text-4xl',
                    active ? 'text-heading' : 'text-heading/25 group-hover:text-heading/60',
                  )}
                >
                  {degree.code}
                </span>
                <span
                  className={cn(
                    'block font-semibold uppercase transition-colors duration-300',
                    compact ? 'mt-1 text-[0.65rem] tracking-[0.1em]' : 'mt-1.5 text-xs tracking-[0.14em]',
                    active ? 'text-primary' : 'text-body/60 group-hover:text-body',
                  )}
                >
                  {degree.name}
                </span>
                {active && (
                  <motion.span
                    layoutId="programmes-degree-bar"
                    transition={pillSpring}
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-0.75 rounded-full bg-linear-to-r from-primary to-secondary"
                  />
                )}
                </button>
              )}
            </li>
          )
        })}
      </ul>
      <ScrollHint show={more} />
    </nav>
  )
}
