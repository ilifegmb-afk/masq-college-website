import { FiAward, FiMail } from 'react-icons/fi'
import { AppLink, CardFrame, Portrait } from '@/components/ui'
import type { StaffMember } from '@/types/academics'
import { ViewDetailsButton } from './ViewDetailsButton'

interface FacultyProfileCardProps {
  member: StaffMember
  /** Shown above the name and linked, where teachers of several departments are listed together. */
  department?: { name: string; href: string }
  /** The teacher's profile page; when given, a "View details" button shows on hover. */
  detailsHref?: string
}

/**
 * A teacher in a compact row: a small rounded photo (or a silhouette) with the name, designation, qualification and
 * subject beside it, and an email button, on a white card frame (CardFrame). With `detailsHref`, hovering it shows a
 * "View details" button that opens the teacher's profile page.
 */
export function FacultyProfileCard({ member, department, detailsHref }: FacultyProfileCardProps) {
  return (
    <article className="group relative isolate flex h-full items-center gap-3 p-3 sm:gap-4 sm:p-4">
      <CardFrame />
      <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl ring-1 ring-line sm:size-20">
        <Portrait
          name={member.name}
          photoUrl={member.photoUrl}
          className="transition-transform duration-500 ease-smooth motion-safe:group-hover:scale-105"
        />
      </div>

      <div className="min-w-0 flex-1">
        {department && (
          <AppLink
            href={department.href}
            className="block text-[0.65rem] leading-snug font-semibold tracking-[0.15em] text-secondary uppercase transition-colors hover:text-primary"
          >
            {department.name}
          </AppLink>
        )}
        <h3 className="text-base leading-snug">{member.name}</h3>
        <p className="text-sm font-medium text-primary">{member.designation}</p>
        <p className="mt-0.5 text-xs">{member.qualification}</p>
        <p className="mt-0.5 flex items-start gap-1.5 text-xs">
          <FiAward aria-hidden className="mt-0.5 shrink-0 text-secondary" />
          {member.specialization}
        </p>
        {detailsHref && <ViewDetailsButton href={detailsHref} name={member.name} className="mt-2.5" />}
      </div>

      <a
        href={`mailto:${member.email}`}
        aria-label={`Email ${member.name}`}
        title={member.email}
        className="grid size-9 shrink-0 place-items-center rounded-full bg-surface text-primary transition-colors duration-300 group-hover:bg-white hover:!bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <FiMail aria-hidden />
      </a>
    </article>
  )
}
