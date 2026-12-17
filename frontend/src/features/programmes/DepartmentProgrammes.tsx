import { Link } from 'react-router'
import { FiArrowDown, FiArrowUpRight, FiClock, FiUsers } from 'react-icons/fi'
import { cn, formatYears, initialsOf } from '@/lib'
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
        <img src={department.iconUrl} alt="" loading="lazy" decoding="async" className={size === 'md' ? 'h-7 w-7 object-contain' : 'h-4 w-4 object-contain'} />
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
 * One department on the Programmes page as a compact table: a tinted header band with the department's mark, name
 * and a link to it, then one line per course (code, name and programme, duration, seats). Each line is a link. Seats
 * are optional in the admin: their column shows only when one of the department's courses has them.
 */
export function DepartmentProgrammes({ department, courses, categoryName }: DepartmentProgrammesProps) {
  const headingId = `${departmentAnchor(department)}-title`
  const href = `/academics/departments/${department.slug}/programmes`
  const hasSeats = courses.some((course) => course.intake)
  const columns = hasSeats
    ? 'grid-cols-[4.5rem_minmax(0,1fr)_6rem_6rem_1.5rem]'
    : 'grid-cols-[4.5rem_minmax(0,1fr)_6rem_1.5rem]'
  const rowColumns = hasSeats
    ? 'md:grid-cols-[4.5rem_minmax(0,1fr)_6rem_6rem_1.5rem]'
    : 'md:grid-cols-[4.5rem_minmax(0,1fr)_6rem_1.5rem]'

  return (
    <section
      id={departmentAnchor(department)}
      aria-labelledby={headingId}
      className="scroll-mt-28 overflow-hidden rounded-2xl border border-line bg-white"
    >
      <header className="relative isolate flex flex-wrap items-center justify-between gap-x-6 gap-y-2 overflow-hidden bg-linear-to-r from-primary to-secondary px-4 py-4 text-white sm:px-5">
        {/* Decoration: soft circles and a faint dot texture. */}
        <span aria-hidden className="absolute -right-10 -top-16 -z-10 h-40 w-40 rounded-full bg-secondary/40 blur-2xl" />
        <span aria-hidden className="absolute right-24 -bottom-12 -z-10 h-24 w-24 rounded-full border-[14px] border-white/10" />
        <span aria-hidden className="absolute inset-0 -z-10 opacity-[0.08] dot-pattern" />

        <div className="flex min-w-0 items-center gap-3">
          <DepartmentMark department={department} size="sm" />
          <h2 id={headingId} className="text-base leading-tight text-white sm:text-lg">
            {department.name}
          </h2>
          {categoryName && (
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[0.65rem] font-semibold tracking-wider text-white uppercase">
              {categoryName}
            </span>
          )}
        </div>
        <Link
          to={href}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-white/90 transition-colors hover:text-white"
        >
          View department <FiArrowUpRight aria-hidden />
        </Link>
      </header>

      {/* Column titles, on larger screens only. */}
      <div
        aria-hidden
        className={cn(
          'hidden gap-4 border-b border-line px-5 py-2 text-[0.7rem] font-semibold tracking-wider text-body/70 uppercase md:grid',
          columns,
        )}
      >
        <span>Code</span>
        <span>Course</span>
        <span>Duration</span>
        {hasSeats && <span>Seats</span>}
        <span />
      </div>

      <ul className="divide-y divide-line">
        {courses.map((course) => (
          <li key={course.id}>
            <Link
              to={href}
              className={cn(
                'group grid items-center gap-x-4 gap-y-1 px-4 py-3 text-sm transition-colors duration-200 hover:bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:px-5',
                rowColumns,
              )}
            >
              <span className="w-fit rounded bg-primary/10 px-1.5 py-0.5 text-xs font-semibold text-primary">
                {course.programme.code}
              </span>
              <span className="min-w-0">
                <span className="block font-medium text-heading transition-colors group-hover:text-primary">
                  {course.name}
                </span>
                {course.programme.name !== course.name && (
                  <span className="block text-xs text-heading/60">{course.programme.name}</span>
                )}
              </span>
              <span className="flex items-center gap-1.5 text-heading/80">
                <FiClock aria-hidden className="text-primary" />
                {formatYears(course.durationYears)}
              </span>
              {hasSeats && (
                <span className="flex items-center gap-1.5 text-heading/80">
                  {course.intake ? (
                    <>
                      <FiUsers aria-hidden className="text-primary" />
                      {course.intake} seats
                    </>
                  ) : null}
                </span>
              )}
              <FiArrowUpRight
                aria-hidden
                className="hidden text-body/40 transition-colors group-hover:text-primary md:block"
              />
            </Link>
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
