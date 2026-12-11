import { cn, initialsOf } from '@/lib'

const sizes = {
  sm: 'h-10 w-10 text-sm',
  md: 'h-16 w-16 text-lg',
  lg: 'h-20 w-20 text-2xl',
  xl: 'h-24 w-24 text-3xl lg:h-28 lg:w-28',
}

interface AvatarProps {
  name: string
  photoUrl?: string
  size?: keyof typeof sizes
}

/** A person's round photo, or their initials on a coloured circle when there is no photo. */
export function Avatar({ name, photoUrl, size = 'md' }: AvatarProps) {
  if (photoUrl) {
    return <img src={photoUrl} alt="" loading="lazy" className={cn('shrink-0 rounded-full object-cover', sizes[size])} />
  }

  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-secondary font-semibold text-white',
        sizes[size],
      )}
    >
      {initialsOf(name)}
    </span>
  )
}
