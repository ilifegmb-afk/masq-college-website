import { FiArrowDown, FiClock, FiUsers } from 'react-icons/fi'
import { ArrowLink } from '@/components/ui'
import { formatYears, initialsOf } from '@/lib'
import type { Department, DepartmentWithCourses } from '@/types/academics'

/** The id each department's block is reached by from the index (`#programmes-commerce`). */
const departmentAnchor = (department: Department) => `programmes-${department.slug}`

/** A department's icon on a small white tile, or its initials when it has no icon. */
export function DepartmentMark({ department, size = 'md' }: { department: Department; size?: 'sm' | 'md' }) {
  return (
    <span
      aria-hidden
      className={
        size === 'md'
          ? 'grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white shadow-sm ring-1 ring-line'
          : 'grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white shadow-sm ring-1 ring-line'
      }
    >
      {department.iconUrl ? (
        <img src={department.iconUrl} alt="" className={size === 'md' ? 'h-7 w-7 object-contain' : 'h-4 w-4 object-contain'} />
      ) : (
        <span className="text-xs font-bold text-primary">{initialsOf(department.name)}</span>
      )}
    </span>
  )
}

interface DepartmentProgrammesProps extends DepartmentWithCourses {
  /** "Aided" or "Self-Finance". */
  categoryName?: string
}

/**
 * One department on the Programmes page, laid out openly (no card): its mark, name and full title with a link to
 * the department, then each course it runs at the chosen level as a row: programme code, course name and
 * eligibility on the left, duration and seats on the right.
 */
export function DepartmentProgrammes({ department, courses, categoryName }: DepartmentProgrammesProps) {
  const headingId = `${departmentAnchor(department)}-title`

  return (
    <section id={departmentAnchor(department)} aria-labelledby={headingId} className="scroll-mt-28">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 items-center gap-4">
          <DepartmentMark department={department} />
          <div className="min-w-0">
            {categoryName && (
              <p className="text-[0.7rem] font-semibold tracking-[0.16em] text-primary uppercase">{categoryName}</p>
            )}
            <h2 id={headingId} className="text-2xl leading-tight">
              {department.name}
            </h2>
            <p className="text-sm">{department.title}</p>
          </div>
        </div>
        <ArrowLink href={`/academics/departments/${department.slug}/programmes`}>View department</ArrowLink>
      </div>

      <ul className="mt-6 border-t border-line">
        {courses.map((course) => (
          <li key={course.id} className="border-b border-line">
            <div className="group grid gap-x-6 gap-y-3 rounded-xl px-2 py-5 transition-colors duration-300 hover:bg-surface sm:px-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="rounded-md bg-primary/8 px-2 py-0.5 text-xs font-semibold text-primary">
                    {course.programme.code}
                  </span>
                  <h3 className="text-lg leading-snug transition-colors duration-300 group-hover:text-primary">
                    {course.name}
                  </h3>
                </div>
                <p className="mt-1.5 text-sm">
                  <span className="font-medium text-heading">Eligibility: </span>
                  {course.eligibility}
                </p>
              </div>

              <dl className="flex shrink-0 items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <FiClock aria-hidden className="text-primary" />
                  <dt className="sr-only">Duration</dt>
                  <dd className="font-medium text-heading">{formatYears(course.durationYears)}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <FiUsers aria-hidden className="text-primary" />
                  <dt className="sr-only">Seats</dt>
                  <dd className="font-medium text-heading">{course.intake} seats</dd>
                </div>
              </dl>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * The departments listed on the page, for jumping to one: its mark, name and how many courses it runs here.
 * Sticks beside the list on large screens.
 */
export function DepartmentIndex({ items }: { items: DepartmentWithCourses[] }) {
  return (
    <nav aria-label="Departments on this page">
      <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-body/70 uppercase">Departments</p>
      <ul className="space-y-0.5">
        {items.map(({ department, courses }) => (
          <li key={department.id}>
            <a
              href={`#${departmentAnchor(department)}`}
              className="group -mx-2 flex items-center gap-3 rounded-lg px-2 py-2 transition-colors duration-200 hover:bg-primary/5"
            >
              <DepartmentMark department={department} size="sm" />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-heading transition-colors duration-200 group-hover:text-primary">
                {department.name}
              </span>
              <span className="text-xs text-body/70 tabular-nums group-hover:hidden">{courses.length}</span>
              <FiArrowDown aria-hidden className="hidden text-sm text-primary group-hover:block" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
