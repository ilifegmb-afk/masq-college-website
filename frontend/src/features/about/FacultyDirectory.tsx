import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FiSearch, FiX } from 'react-icons/fi'
import { FacultyProfileCard } from '@/components/cards'
import { BlurFade } from '@/components/ui'
import { easeSmooth } from '@/lib'
import type { FacultyWithDepartment } from '@/types/about'

/**
 * Every teacher as a compact row with a small photo, in two columns, with a search box. A department name on a row
 * opens that department's faculty page.
 */
export function FacultyDirectory({ faculty }: { faculty: FacultyWithDepartment[] }) {
  const [query, setQuery] = useState('')

  const term = query.trim().toLowerCase()
  const shown = term
    ? faculty.filter((member) =>
        [
          member.name,
          member.designation,
          member.qualification,
          member.specialization,
          ...(member.subjects ?? []),
          member.department.name,
        ].some((text) => text?.toLowerCase().includes(term)),
      )
    : faculty

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-80">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name or subject"
            aria-label="Search faculty by name or subject"
            className="peer h-11 w-full rounded-full border border-line bg-white pr-4 pl-11 text-sm text-heading transition-colors placeholder:text-body/70 focus:border-primary focus:outline-none"
          />
          {/* After the input so it can follow the input's focus (peer-focus). */}
          <FiSearch
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-body transition-colors peer-focus:text-primary"
          />
        </div>
        <p aria-live="polite" className="text-sm">
          {term ? (
            <>
              Showing <span className="font-semibold text-heading">{shown.length}</span> of {faculty.length}
            </>
          ) : (
            <>
              <span className="font-semibold text-heading">{faculty.length}</span> teachers
            </>
          )}
        </p>
      </div>

      {shown.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-surface px-6 py-12 text-center">
          <p>No teachers match “{query.trim()}”.</p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <FiX aria-hidden />
            Clear search
          </button>
        </div>
      ) : (
        // relative: popLayout takes leaving rows out of the grid and places them against this list.
        <ul className="relative mt-6 grid gap-5 border-t border-line pt-6 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {shown.map((member, index) => (
              <motion.li
                key={member.id}
                layout="position"
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.4, ease: easeSmooth }}
              >
                <BlurFade delay={(index % 2) * 0.06} className="h-full">
                  <FacultyProfileCard
                    member={member}
                    department={{ name: member.department.name, href: `/academics/departments/${member.department.slug}/faculty` }}
                    detailsHref={`/faculty/${member.id}`}
                  />
                </BlurFade>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )
}
