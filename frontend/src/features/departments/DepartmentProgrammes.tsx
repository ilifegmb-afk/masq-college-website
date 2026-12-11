import { useState } from 'react'
import { CourseCard } from '@/components/cards'
import { PanelHeading } from '@/components/ui'
import { useSite } from '@/context/site-context'
import type { DepartmentDetail } from '@/types/academics'
import { DegreeTabs } from '../programmes'
import { EmptyPanel } from './EmptyPanel'

/** The department's courses, with a tab for each degree: UG, PG and Research. */
export function DepartmentProgrammes({ department }: { department: DepartmentDetail }) {
  const { degrees } = useSite()
  const [selected, setSelected] = useState<string>()

  const groups = degrees
    .map((degree) => ({
      degree,
      courses: department.courses.filter((course) => course.degree.id === degree.id),
    }))
    .filter((group) => group.courses.length > 0)

  // The chosen degree, or the first one the department offers.
  const active = groups.find((group) => group.degree.id === selected) ?? groups[0]

  return (
    <div>
      <PanelHeading title="Programmes" description="Courses offered by the department, with duration and seats." />

      {groups.length === 0 ? (
        <EmptyPanel>Programme details will be added soon.</EmptyPanel>
      ) : (
        <>
          <div className="mb-6">
            <DegreeTabs
              degrees={groups.map((group) => group.degree)}
              activeId={active.degree.id}
              compact
              onSelect={(degree) => setSelected(degree.id)}
            />
          </div>

          <ul className="grid gap-5 md:grid-cols-2">
            {active.courses.map((course) => (
              <li key={course.id}>
                <CourseCard course={course} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
