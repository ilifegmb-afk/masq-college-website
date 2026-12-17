import { FiArrowUpRight, FiAward, FiMail } from 'react-icons/fi'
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
 * "View details" button that opens the teacher's profile page; on phones a round arrow under the email button does it.
 */
export function FacultyProfileCard({ member, department, detailsHref }: FacultyProfileCardProps) {
  return (
    <article className="group relative isolate flex h-full items-start gap-3 p-3 sm:gap-4 sm:p-4">
      <CardFrame />
      <div className="relative size-16 shrink-0 overflow-hidden rounded-lg sm:size-20">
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
            className="block text-[0.65rem] leading-snug font-semibold tracking-[0.15em] text-[#8171e6] uppercase transition-colors hover:text-primary"
          >
            {department.name}
          </AppLink>
        )}
        <h3 className="text-base leading-snug">{member.name}</h3>
        <p className="text-sm font-medium text-[#3e4663]">{member.designation}</p>
        <p className="mt-0.5 text-xs">{member.qualification}</p>
        {member.specialization && (
          <p className="mt-0.5 flex items-start gap-1.5 text-xs">
            <FiAward aria-hidden className="mt-0.5 shrink-0 text-secondary" />
            {member.specialization}
          </p>
        )}
        {detailsHref && <ViewDetailsButton href={detailsHref} name={member.name} className="mt-2.5 max-sm:hidden" />}
      </div>

      <div className="flex shrink-0 flex-col gap-2 self-center">
        <a
          href={`mailto:${member.email}`}
          aria-label={`Email ${member.name}`}
          title={member.email}
          className="grid size-9 place-items-center rounded-full bg-surface text-primary transition-colors duration-300 group-hover:bg-white hover:!bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <FiMail aria-hidden />
        </a>
        {/* On phones the "View details" pill gives way to this round arrow under the mail button. */}
        {detailsHref && (
          <AppLink
            href={detailsHref}
            aria-label={`View details of ${member.name}`}
            className="grid size-9 place-items-center rounded-full bg-heading/10 text-heading transition-colors duration-300 active:bg-primary active:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:hidden"
          >
            <FiArrowUpRight aria-hidden />
          </AppLink>
        )}
      </div>
    </article>
  )
}
