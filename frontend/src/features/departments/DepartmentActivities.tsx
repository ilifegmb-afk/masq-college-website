import { useState } from 'react'
import { FiSearch } from 'react-icons/fi'
import { EventCard } from '@/components/cards'
import { PanelHeading } from '@/components/ui'
import { useAsync } from '@/hooks'
import { academicYearOf } from '@/lib'
import { getEvents } from '@/services/homeService'
import type { DepartmentDetail } from '@/types/academics'
import { categoriesOf } from '../events/eventFilters'
import { EmptyPanel } from './EmptyPanel'
import { FilterDropdown } from './FilterDropdown'

const ALL = ''

const unique = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b))

/**
 * The events, seminars and functions the department held or will hold: the Events page's cards for the events
 * whose department is this one, with a search and Category / Academic year filters. Newest first.
 */
export function DepartmentActivities({ department }: { department: DepartmentDetail }) {
  const { data, loading } = useAsync(getEvents, { cacheKey: 'events' })
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(ALL)
  const [year, setYear] = useState(ALL)

  const activities = (data?.items ?? [])
    .filter((event) => event.department === department.name)
    .sort((a, b) => b.date.localeCompare(a.date))

  const categories = unique(activities.flatMap(categoriesOf))
  // Newest year first.
  const years = unique(activities.map((event) => academicYearOf(event.date))).reverse()

  const term = query.trim().toLowerCase()
  const shown = activities.filter(
    (event) =>
      (category === ALL || categoriesOf(event).includes(category)) &&
      (year === ALL || academicYearOf(event.date) === year) &&
      (!term || [event.title, event.description ?? '', event.location, ...(event.tags ?? [])].some((text) => text.toLowerCase().includes(term))),
  )
  const filtered = Boolean(term) || category !== ALL || year !== ALL
  const clearAll = () => {
    setQuery('')
    setCategory(ALL)
    setYear(ALL)
  }

  return (
    <div>
      <PanelHeading title="Activities" description="Events, seminars and functions organised by the department." />

      {loading && !data ? (
        <p>Loading...</p>
      ) : activities.length === 0 ? (
        <EmptyPanel>Department activities will be added soon.</EmptyPanel>
      ) : (
        <>
          <div role="search" aria-label="Filter activities" className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_13rem_13rem]">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <FiSearch aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-body" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search activities"
                aria-label="Search activities"
                className="h-10 w-full rounded-md border border-line bg-white pr-3 pl-10 text-sm text-heading transition-colors focus:border-primary focus:outline-none"
              />
            </div>
            <FilterDropdown label="Category" allLabel="All categories" options={categories} value={category} onChange={setCategory} />
            <FilterDropdown label="Academic year" allLabel="All years" options={years} value={year} onChange={setYear} />
          </div>

          <p className="mb-4 text-sm text-body" aria-live="polite">
            Showing {shown.length} of {activities.length} activities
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
            <EmptyPanel>No activities match your search.</EmptyPanel>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((event) => (
                <li key={event.id}>
                  <EventCard event={event} compact />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
