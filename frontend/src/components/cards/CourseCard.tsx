import { FiClock, FiUsers } from 'react-icons/fi'
import { MetaList } from '@/components/ui'
import { formatYears } from '@/lib'
import type { CourseDetail } from '@/types/academics'

/**
 * A course with its programme (when that is named differently), a line or two about it, its duration and its seats
 * (only when known: they are optional in the admin).
 */
export function CourseCard({ course }: { course: CourseDetail }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 transition-shadow hover:shadow-lg">
      <h4 className="text-lg">{course.name}</h4>
      {course.programme.name !== course.name && <p className="text-sm">{course.programme.name}</p>}
      {course.description && <p className="mt-2 line-clamp-3 text-sm">{course.description}</p>}

      <MetaList
        className="mt-3"
        items={[
          { icon: FiClock, label: formatYears(course.durationYears) },
          ...(course.intake ? [{ icon: FiUsers, label: `${course.intake} seats` }] : []),
        ]}
      />
    </article>
  )
}
