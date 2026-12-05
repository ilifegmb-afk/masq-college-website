import { FiArrowRight } from 'react-icons/fi'
import { AppLink } from '@/components/ui'
import { cn } from '@/lib'

interface ViewDetailsButtonProps {
  href: string
  /** Who or what it opens, for screen readers, e.g. the teacher's name. */
  name: string
  className?: string
}

/**
 * A small "View details" pill in the brand gradient, placed inside a card. It keeps its space but stays invisible
 * until the card (a "group") is hovered or the button has keyboard focus, then fades and slides into place, so the
 * card never changes size. On touch screens, which have no hover, it is always there.
 */
export function ViewDetailsButton({ href, name, className }: ViewDetailsButtonProps) {
  return (
    <AppLink
      href={href}
      aria-label={`View details of ${name}`}
      className={cn(
        'group/details inline-flex w-fit items-center gap-1.5 rounded-full bg-linear-to-r from-primary to-secondary px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-primary/25 transition duration-300 ease-smooth',
        'pointer-events-none -translate-x-1.5 opacity-0 group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100',
        'focus-visible:pointer-events-auto focus-visible:translate-x-0 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        'pointer-coarse:pointer-events-auto pointer-coarse:translate-x-0 pointer-coarse:opacity-100',
        className,
      )}
    >
      View details
      <FiArrowRight aria-hidden className="text-sm transition-transform duration-300 group-hover/details:translate-x-0.5" />
    </AppLink>
  )
}
