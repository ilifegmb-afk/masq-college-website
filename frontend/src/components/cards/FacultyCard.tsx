import { FiAward, FiBriefcase, FiMail } from 'react-icons/fi'
import { Avatar, CardFrame, MetaList } from '@/components/ui'
import type { StaffMember } from '@/types/academics'
import { ViewDetailsButton } from './ViewDetailsButton'

/**
 * A staff member: portrait (or initials), name, designation, qualification and contact. With `detailsHref`, hovering
 * it shows a "View details" button that opens their profile page.
 */
export function FacultyCard({ member, detailsHref }: { member: StaffMember; detailsHref?: string }) {
  return (
    <article className="group relative isolate flex h-full gap-4 p-5">
      <CardFrame />
      <Avatar name={member.name} photoUrl={member.photoUrl} />

      <div className="min-w-0 flex-1">
        <h3 className="text-base">{member.name}</h3>
        <p className="text-sm font-medium text-[#3e4663]">{member.designation}</p>
        <p className="mt-0.5 text-sm">{member.qualification}</p>

        <MetaList
          className="mt-3 border-t border-line pt-3"
          items={[
            ...(member.specialization ? [{ icon: FiAward, label: member.specialization }] : []),
            ...(member.experienceYears > 0 ? [{ icon: FiBriefcase, label: `${member.experienceYears} years experience` }] : []),
          ]}
        />
        <a
          href={`mailto:${member.email}`}
          className="mt-1.5 flex items-center gap-1.5 break-all text-sm transition-colors hover:text-primary"
        >
          <FiMail aria-hidden className="shrink-0 text-primary" />
          {member.email}
        </a>
        {detailsHref && <ViewDetailsButton href={detailsHref} name={member.name} className="mt-3" />}
      </div>
    </article>
  )
}
