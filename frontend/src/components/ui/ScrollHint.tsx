import { LuPointer } from 'react-icons/lu'
import { cn } from '@/lib'

interface ScrollHintProps {
  /** Whether the row has more past its right edge (see useScrollHint). */
  show: boolean
  /** On a dark or coloured background: a see-through white chip instead of a solid white one. */
  onDark?: boolean
  className?: string
}

/**
 * A small round chip with a pointing hand that now and then nudges sideways, like a finger swiping, at the right end
 * of a row that scrolls sideways: tells phone visitors there is more to swipe to. It fades away once the row is
 * scrolled to its end. Its parent must be `relative` and must not be the scrolling row itself (it would scroll away
 * with the items). Decorative only, and taps go through it.
 */
export function ScrollHint({ show, onDark = false, className }: ScrollHintProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'pointer-events-none absolute top-1/2 right-1.5 z-10 grid size-6 -translate-y-1/2 place-items-center rounded-full transition-opacity duration-300',
        onDark ? 'bg-white/20 text-white ring-1 ring-white/30 backdrop-blur-sm' : 'bg-white text-primary shadow-md ring-1 ring-line',
        show ? 'opacity-100' : 'opacity-0',
        className,
      )}
    >
      <LuPointer className="size-3.5 motion-safe:animate-swipe-hint" />
    </span>
  )
}
