import { cn } from '@/lib'

// Soft brand tints for the stand-in picture, picked from the name, so a row of people without photos
// doesn't look like one tile repeated.
const tints = ['from-primary/20 to-secondary/35', 'from-secondary/25 to-primary/20', 'from-primary/30 to-primary/10']

interface PortraitProps {
  name: string
  photoUrl?: string
  /** Classes for the picture itself, e.g. a hover zoom. The frame around it sets the size. */
  className?: string
}

/** A person's photo, filling its frame, or a head-and-shoulders silhouette on a soft tint when there is no photo. */
export function Portrait({ name, photoUrl, className }: PortraitProps) {
  if (photoUrl) {
    return <img src={photoUrl} alt="" loading="lazy" className={cn('size-full object-cover', className)} />
  }

  const tint = tints[[...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % tints.length]

  return (
    <div aria-hidden className={cn('relative size-full bg-linear-to-br', tint, className)}>
      <svg viewBox="0 0 100 100" fill="currentColor" className="absolute inset-x-[12%] bottom-0 text-white/90">
        <circle cx="50" cy="40" r="19" />
        <path d="M10 100c0-24 17-39 40-39s40 15 40 39z" />
      </svg>
    </div>
  )
}
