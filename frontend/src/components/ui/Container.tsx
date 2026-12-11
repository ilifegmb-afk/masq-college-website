import type { ReactNode } from 'react'
import { cn } from '@/lib'

interface ContainerProps {
  children: ReactNode
  className?: string
  /** As wide as the header, so the content's edges line up with the college logo. */
  wide?: boolean
}

export function Container({ children, className, wide }: ContainerProps) {
  return <div className={cn('mx-auto w-full px-4 sm:px-6', wide ? 'max-w-[96rem]' : 'max-w-7xl lg:px-8', className)}>{children}</div>
}
