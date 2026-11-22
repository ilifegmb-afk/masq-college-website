import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib'
import { AppLink } from './AppLink'

type Variant = 'primary' | 'outline' | 'light'
type Size = 'sm' | 'md'

interface StyleProps {
  variant?: Variant
  size?: Size
}

// active:scale-97 gives a small "press" as the button is clicked. group/btn lets the label roll (see RollingLabel).
const base =
  'group/btn inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition active:scale-97 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

const variants: Record<Variant, string> = {
  primary: 'bg-linear-to-r from-primary to-secondary text-white shadow-md hover:opacity-90',
  outline: 'border border-primary text-primary hover:bg-primary hover:text-white',
  light: 'bg-white text-heading shadow-md hover:bg-white/90',
}

const sizes: Record<Size, string> = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-7 py-3 text-base',
}

function styles({ variant = 'primary', size = 'md' }: StyleProps, className?: string) {
  return cn(base, variants[variant], sizes[size], className)
}

const rollClass = 'inline-flex items-center justify-center gap-2 transition-transform duration-300 ease-smooth'

/**
 * On hover (or keyboard focus) the label rolls up out of view while an identical copy rolls in from below.
 * The copy is hidden from screen readers. Visitors who prefer reduced motion get a still label.
 */
function RollingLabel({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-flex overflow-hidden">
      <span
        className={cn(rollClass, 'motion-safe:group-hover/btn:-translate-y-full motion-safe:group-focus-visible/btn:-translate-y-full')}
      >
        {children}
      </span>
      <span
        aria-hidden
        className={cn(
          rollClass,
          'absolute inset-0 translate-y-full motion-safe:group-hover/btn:translate-y-0 motion-safe:group-focus-visible/btn:translate-y-0 motion-reduce:hidden',
        )}
      >
        {children}
      </span>
    </span>
  )
}

type ButtonProps = StyleProps & ButtonHTMLAttributes<HTMLButtonElement>

export function Button({ variant, size, className, children, ...rest }: ButtonProps) {
  return (
    <button type="button" className={styles({ variant, size }, className)} {...rest}>
      <RollingLabel>{children}</RollingLabel>
    </button>
  )
}

type ButtonLinkProps = StyleProps & AnchorHTMLAttributes<HTMLAnchorElement>

export function ButtonLink({ variant, size, className, href = '#', children, ...rest }: ButtonLinkProps) {
  return (
    <AppLink href={href} className={styles({ variant, size }, className)} {...rest}>
      <RollingLabel>{children}</RollingLabel>
    </AppLink>
  )
}
