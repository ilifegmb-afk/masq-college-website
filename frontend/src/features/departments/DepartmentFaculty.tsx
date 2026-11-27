import { FacultyProfileCard } from '@/components/cards'
import { BlurFade, PanelHeading } from '@/components/ui'
import type { DepartmentDetail } from '@/types/academics'
import { EmptyPanel } from './EmptyPanel'

/** All staff of the department as portrait cards, head first. */
export function DepartmentFaculty({ department }: { department: DepartmentDetail }) {
  const members = [...department.faculty].sort((a, b) => Number(b.isHead ?? false) - Number(a.isHead ?? false))

  return (
    <div>
      <PanelHeading title="Faculty" description={`Meet the teachers of the ${department.title}.`} />

      {members.length === 0 ? (
        <EmptyPanel>Faculty details will be added soon.</EmptyPanel>
      ) : (
        <ul className="grid gap-x-6 gap-y-2 md:grid-cols-2">
          {members.map((member, index) => (
            <li key={member.id}>
              <BlurFade delay={(index % 2) * 0.06} className="h-full">
                <FacultyProfileCard member={member} />
              </BlurFade>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
