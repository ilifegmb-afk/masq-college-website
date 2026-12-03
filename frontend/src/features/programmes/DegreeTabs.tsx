import { Link } from 'react-router'
import { motion } from 'motion/react'
import type { ScrollState } from '@/components/layout'
import { cn, pillSpring } from '@/lib'
import type { Degree } from '@/types/academics'

interface DegreeTabsProps {
  degrees: Degree[]
  activeId: string
  /** Address of each tab (keeps the chosen category). */
  hrefOf: (degree: Degree) => string
}

const keepScroll: ScrollState = { keepScroll: true }

/**
 * The levels of study as large tabs across the page: the short code big, the full name under it. A gradient bar
 * slides under the chosen one. Switching keeps the scroll position.
 */
export function DegreeTabs({ degrees, activeId, hrefOf }: DegreeTabsProps) {
  return (
    <nav aria-label="Level of study" className="border-b border-line">
      <ul className="-mb-px flex gap-2 overflow-x-auto scrollbar-none sm:gap-8">
        {degrees.map((degree) => {
          const active = degree.id === activeId
          return (
            <li key={degree.id} className="shrink-0">
              <Link
                to={hrefOf(degree)}
                state={keepScroll}
                aria-current={active ? 'page' : undefined}
                className="group relative block px-3 pt-2 pb-4 sm:px-1"
              >
                <span
                  className={cn(
                    'block text-3xl leading-none font-bold transition-colors duration-300 sm:text-4xl',
                    active ? 'text-heading' : 'text-heading/25 group-hover:text-heading/60',
                  )}
                >
                  {degree.code}
                </span>
                <span
                  className={cn(
                    'mt-1.5 block text-xs font-semibold tracking-[0.14em] uppercase transition-colors duration-300',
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
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
