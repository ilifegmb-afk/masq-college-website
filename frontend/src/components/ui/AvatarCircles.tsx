import { FiArrowRight } from 'react-icons/fi'
import { cn, initialsOf } from '@/lib'
import { AppLink } from './AppLink'

interface Person {
  name: string
  photoUrl?: string
}

interface AvatarCirclesProps {
  /** The faces shown in the stack (a few is enough; the rest are counted in `more`). */
  people: Person[]
  /** How many more people there are than the faces shown, as "+N" at the end of the stack. */
  more: number
  /** Where the stack leads, e.g. the alumni page, and the words shown beside it. */
  href: string
  label: string
  /** The label beside the faces ("row"), or under them ("stacked"), for narrow spaces. */
  layout?: 'row' | 'stacked'
  className?: string
}

/**
 * A short stack of overlapping round faces ending in a "+N" bubble, with a label, all one link: "these and N more
 * people". After Magic UI's Avatar Circles (https://magicui.design/docs/components/avatar-circles). The faces spread
 * apart a little on hover. A person without a photo is shown by their initials on the brand gradient.
 */
export function AvatarCircles({ people, more, href, label, layout = 'row', className }: AvatarCirclesProps) {
  return (
    <AppLink
      href={href}
      className={cn('group inline-flex items-center', layout === 'row' ? 'gap-4' : 'flex-col gap-3', className)}
    >
      <span aria-hidden className="flex">
        {people.map((person, index) => (
          <span
            key={`${person.name}-${index}`}
            className={cn(
              'grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-linear-to-br from-primary to-secondary text-xs font-semibold text-white ring-[3px] ring-white transition-[margin] duration-300 ease-smooth',
              index > 0 && '-ml-3.5 group-hover:-ml-1.5',
            )}
          >
            {person.photoUrl ? (
              <img src={person.photoUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
            ) : (
              initialsOf(person.name)
            )}
          </span>
        ))}
        {more > 0 && (
          <span className="-ml-3.5 grid h-11 min-w-11 shrink-0 place-items-center rounded-full bg-heading px-2 text-xs font-semibold text-white ring-[3px] ring-white transition-[margin,background-color] duration-300 ease-smooth group-hover:-ml-1.5 group-hover:bg-primary">
            +{more}
          </span>
        )}
      </span>
      <span className="flex items-center gap-2 text-sm font-semibold text-primary">
        {label}
        <FiArrowRight aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
      </span>
    </AppLink>
  )
}
