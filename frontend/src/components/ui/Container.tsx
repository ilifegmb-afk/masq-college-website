import type { ReactNode } from 'react'
import { cn } from '@/lib'

interface ContainerProps {
  children: ReactNode
  className?: string
  /** As wide as the header (a fixed 1440px), so the content's edges line up with the college logo. */
  wide?: boolean
}

/** The page's fixed content width (1280px), or the header's (1440px) when `wide`. */
export function Container({ children, className, wide }: ContainerProps) {
  return <div className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', wide ? 'max-w-360' : 'max-w-7xl', className)}>{children}</div>
}
