import { FiArrowUpRight } from 'react-icons/fi'
import { cn } from '@/lib'

const sizes = {
  sm: 'h-10 px-5 text-sm',
  md: 'h-12 px-7 text-base',
  lg: 'h-14 px-9 text-lg',
}

interface ApplyButtonProps {
  /** The online application form. */
  href: string
  size?: keyof typeof sizes
  /** A soft ring that keeps spreading out from the button, to draw the eye (used once per screen, in the header). */
  pulse?: boolean
  className?: string
}

/**
 * The highlighted Apply Now button: a brand-gradient pill with a band of light sweeping across it every few seconds.
 * On hover it lifts a little and the gradient slides. It opens the online application form in a new tab. Visitors
 * who prefer reduced motion get a still button.
 */
export function ApplyButton({ href, size = 'md', pulse = false, className }: ApplyButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'group/apply relative isolate inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap text-white shadow-lg shadow-primary/35 transition-[translate,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/45 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary',
        sizes[size],
        className,
      )}
    >
      {pulse && <span aria-hidden className="absolute inset-0 -z-20 animate-apply-pulse rounded-full bg-primary/50 motion-reduce:hidden" />}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 overflow-hidden rounded-full bg-linear-to-r from-primary via-secondary to-primary bg-size-[200%_100%] transition-[background-position] duration-500 group-hover/apply:bg-right"
      >
        <span className="absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 animate-logo-shine bg-linear-to-r from-transparent via-white/50 to-transparent motion-reduce:hidden" />
      </span>
      Apply Now
      <FiArrowUpRight
        aria-hidden
        className="transition-transform duration-300 group-hover/apply:translate-x-0.5 group-hover/apply:-translate-y-0.5"
      />
      <span className="sr-only">(opens the application form in a new tab)</span>
    </a>
  )
}
