import { useState } from 'react'
import { FiSearch } from 'react-icons/fi'
import { ResourceCard } from '@/components/cards'
import { PanelHeading } from '@/components/ui'
import type { DepartmentDetail } from '@/types/academics'
import { EmptyPanel } from './EmptyPanel'
import { FilterDropdown } from './FilterDropdown'

const ALL = ''

const fieldClass =
  'h-10 w-full rounded-md border border-line bg-white px-3 text-sm text-heading transition-colors focus:border-primary focus:outline-none'

/** Online courses, video lectures and digital libraries the department recommends, with search and staff / subject filters. */
export function DepartmentELearning({ department }: { department: DepartmentDetail }) {
  const resources = department.eLearning
  const [query, setQuery] = useState('')
  const [staff, setStaff] = useState(ALL)
  const [subject, setSubject] = useState(ALL)

  const unique = (values: (string | undefined)[]) =>
    [...new Set(values.filter((value): value is string => Boolean(value)))].sort((a, b) => a.localeCompare(b))
  const staffNames = unique(resources.map((resource) => resource.author))
  const subjects = unique(resources.map((resource) => resource.subject))

  const term = query.trim().toLowerCase()
  const shown = resources.filter(
    (resource) =>
      (staff === ALL || resource.author === staff) &&
      (subject === ALL || resource.subject === subject) &&
      (!term || [resource.title, resource.description, resource.subject, resource.author].some((text) => text?.toLowerCase().includes(term))),
  )
  const filtered = Boolean(term) || staff !== ALL || subject !== ALL
  const clearAll = () => {
    setQuery('')
    setStaff(ALL)
    setSubject(ALL)
  }

  return (
    <div>
      <PanelHeading
        title="E-Learning"
        description="Online courses and study material recommended by the department."
        descriptionClassName="text-[#66258a]"
      />

      {resources.length === 0 ? (
        <EmptyPanel>E-learning resources will be added soon.</EmptyPanel>
      ) : (
        <>
          <div role="search" aria-label="Filter e-learning resources" className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_13rem_13rem]">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <FiSearch aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-body" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search title, subject or staff"
                aria-label="Search e-learning resources"
                className={`${fieldClass} pl-10`}
              />
            </div>
            <FilterDropdown label="Staff" allLabel="All staff" options={staffNames} value={staff} onChange={setStaff} />
            <FilterDropdown label="Subject" allLabel="All subjects" options={subjects} value={subject} onChange={setSubject} />
          </div>

          <p className="mb-4 text-sm text-body" aria-live="polite">
            Showing {shown.length} of {resources.length} resources
            {filtered && (
              <>
                {' · '}
                <button type="button" onClick={clearAll} className="font-medium text-primary hover:underline">
                  Clear filters
                </button>
              </>
            )}
          </p>

          {shown.length === 0 ? (
            <EmptyPanel>No resources match your search.</EmptyPanel>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((resource) => (
                <li key={resource.id}>
                  <ResourceCard resource={resource} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
