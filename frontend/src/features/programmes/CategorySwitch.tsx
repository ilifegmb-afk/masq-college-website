import { Link } from 'react-router'
import { motion } from 'motion/react'
import type { ScrollState } from '@/components/layout'
import { cn, pillSpring } from '@/lib'

export interface CategoryOption {
  id: string
  label: string
  to: string
  active: boolean
}

const keepScroll: ScrollState = { keepScroll: true }

/** All / Aided / Self-Finance as one rounded switch; a dark pill slides to the chosen option. */
export function CategorySwitch({ options }: { options: CategoryOption[] }) {
  return (
    <nav aria-label="Category">
      <ul className="isolate inline-flex rounded-full bg-surface p-1 ring-1 ring-line">
        {options.map((option) => (
          <li key={option.id}>
            <Link
              to={option.to}
              state={keepScroll}
              aria-current={option.active ? 'page' : undefined}
              className={cn(
                'relative block rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-300 sm:text-sm',
                option.active ? 'text-white' : 'text-heading hover:text-primary',
              )}
            >
              {option.active && (
                <motion.span
                  layoutId="programmes-category-pill"
                  transition={pillSpring}
                  aria-hidden
                  className="absolute inset-0 -z-10 rounded-full bg-heading shadow-md"
                />
              )}
              {option.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
