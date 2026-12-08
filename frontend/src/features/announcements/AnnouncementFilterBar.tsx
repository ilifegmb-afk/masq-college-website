import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { IconType } from 'react-icons'
import { FiCalendar, FiChevronDown, FiGrid, FiLayers, FiSearch } from 'react-icons/fi'
import { useFormatters } from '@/hooks'
import { cn, easeSmooth } from '@/lib'
import { CheckOption, DateField, DepartmentChecklist, SelectOption } from '../events/EventFilterPanel'
import type { FacetGroup, FacetOption } from '../events/EventFilterPanel'
import type { EventFilters } from '../events/eventFilters'

interface AnnouncementFilterBarProps {
  query: string
  onQueryChange: (query: string) => void
  filters: EventFilters
  onChange: (filters: EventFilters) => void
  categories: FacetOption[]
  years: FacetOption[]
  departments: FacetGroup[]
}

/** "All departments", "Commerce" or "Commerce +2". */
const summarise = (selected: string[], all: string) =>
  selected.length === 0 ? all : selected.length === 1 ? selected[0] : `${selected[0]} +${selected.length - 1}`

/**
 * The Announcements page's filters in one bar across the page, with the same choices as the Events page's side panel:
 * a search box, then Academic year (a drop-down list), Department (check boxes grouped by stream), Category (check
 * boxes) and Date (From and To). Each choice shows how many announcements it would give. On wide screens it is a
 * single row; on smaller ones the search box takes the first row and the filters share the next ones.
 */
export function AnnouncementFilterBar({
  query,
  onQueryChange,
  filters,
  onChange,
  categories,
  years,
  departments,
}: AnnouncementFilterBarProps) {
  const { date: formatDate } = useFormatters()

  const toggle = (key: 'categories' | 'departments', value: string) => {
    const list = filters[key]
    onChange({ ...filters, [key]: list.includes(value) ? list.filter((item) => item !== value) : [...list, value] })
  }

  const { from, to } = filters
  const dateSummary =
    from && to ? `${formatDate(from)} - ${formatDate(to)}` : from ? `From ${formatDate(from)}` : to ? `Until ${formatDate(to)}` : 'Any date'

  return (
    // relative: on phones and tablets the drop-downs open under the whole bar, at its full width.
    <div role="search" aria-label="Filter announcements" className="relative rounded-lg bg-white shadow-lg shadow-primary/5 ring-1 ring-line">
      {/* A thin brand-gradient line along the top, as on the Events page's filter panel. */}
      <span aria-hidden className="absolute inset-x-0 top-0 h-1 rounded-t-lg bg-linear-to-r from-primary to-secondary" />

      <div className="grid grid-cols-2 gap-3 p-4 pt-5 sm:grid-cols-4 xl:grid-cols-[minmax(0,1fr)_repeat(4,minmax(0,12rem))]">
        <div className="relative col-span-2 sm:col-span-4 xl:col-span-1">
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') onQueryChange('')
            }}
            placeholder="Search announcements"
            aria-label="Search announcements by title, topic or file name"
            className="peer h-10 w-full rounded-md border border-line bg-surface/60 pr-3 pl-10 text-sm text-heading transition-colors placeholder:text-body/70 focus:border-primary focus:bg-white focus:outline-none"
          />
          {/* After the input so it can follow the input's focus (peer-focus). */}
          <FiSearch
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-body transition-colors peer-focus:text-primary"
          />
        </div>

        <SelectOption
          label="Academic year"
          allLabel="All years"
          value={filters.year}
          options={years}
          onChange={(year) => onChange({ ...filters, year })}
        />

        <FilterMenu
          label="Department"
          icon={FiLayers}
          summary={summarise(filters.departments, 'All departments')}
          selected={filters.departments.length}
          onClear={() => onChange({ ...filters, departments: [] })}
        >
          <DepartmentChecklist groups={departments} selected={filters.departments} onToggle={(value) => toggle('departments', value)} />
        </FilterMenu>

        <FilterMenu
          label="Category"
          icon={FiGrid}
          summary={summarise(filters.categories, 'All categories')}
          selected={filters.categories.length}
          onClear={() => onChange({ ...filters, categories: [] })}
          align="right"
        >
          <ul className="scrollbar-slim max-h-72 space-y-0.5 overflow-y-auto overscroll-contain px-3 py-2">
            {categories.map((option) => (
              <li key={option.value}>
                <CheckOption
                  option={option}
                  checked={filters.categories.includes(option.value)}
                  onChange={() => toggle('categories', option.value)}
                />
              </li>
            ))}
          </ul>
        </FilterMenu>

        <FilterMenu
          label="Date"
          icon={FiCalendar}
          summary={dateSummary}
          selected={from || to ? 1 : 0}
          onClear={() => onChange({ ...filters, from: '', to: '' })}
          align="right"
        >
          <div className="grid grid-cols-2 gap-2 p-3">
            <DateField label="From" value={from} max={to || undefined} onChange={(value) => onChange({ ...filters, from: value })} />
            <DateField label="To" value={to} min={from || undefined} onChange={(value) => onChange({ ...filters, to: value })} />
          </div>
        </FilterMenu>
      </div>
    </div>
  )
}

interface FilterMenuProps {
  label: string
  icon: IconType
  /** What is chosen, shown on the button, e.g. "All categories" or "Exam +1". */
  summary: string
  /** How many of its choices are made, shown as a badge on the button. */
  selected: number
  onClear: () => void
  /** On wide screens, which edge of the button the drop-down lines up with. */
  align?: 'left' | 'right'
  children: ReactNode
}

/**
 * One filter of the bar: a button naming the choice that opens a drop-down under it, with Clear and Done at the
 * bottom. A click outside it or Escape closes it.
 */
function FilterMenu({ label, icon: Icon, summary, selected, onClear, align = 'left', children }: FilterMenuProps) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    // Below lg the drop-down is placed against the whole bar; from lg on, against this button.
    <div ref={root} className="min-w-0 lg:relative">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className={cn(
          'flex h-10 w-full items-center gap-2 rounded-md border bg-white px-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          selected > 0 ? 'border-primary font-medium text-primary' : 'border-line text-heading hover:border-primary',
          open && 'border-primary',
        )}
      >
        <Icon aria-hidden className="shrink-0 text-primary" />
        <span className="sr-only">{label}: </span>
        <span className="min-w-0 flex-1 truncate">{summary}</span>
        {selected > 1 && (
          <span className="rounded-full bg-primary px-1.5 py-0.5 text-[0.65rem] leading-none font-bold text-white">{selected}</span>
        )}
        <FiChevronDown aria-hidden className={cn('shrink-0 text-body transition-transform duration-300', open && 'rotate-180')} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            role="group"
            aria-label={label}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
            transition={{ duration: 0.25, ease: easeSmooth }}
            className={cn(
              'absolute inset-x-4 top-full z-30 mt-2 overflow-hidden rounded-md bg-white shadow-xl shadow-heading/10 ring-1 ring-line lg:inset-x-auto lg:w-80',
              align === 'right' ? 'lg:right-0' : 'lg:left-0',
            )}
          >
            <p className="border-b border-line px-3 py-2.5 text-[0.7rem] font-bold tracking-wider text-body/80 uppercase">{label}</p>
            {children}
            <div className="flex items-center justify-between border-t border-line bg-surface/50 px-3 py-2">
              <button
                type="button"
                onClick={onClear}
                disabled={selected === 0}
                className="text-xs font-semibold text-body transition-colors hover:text-primary disabled:opacity-40 disabled:hover:text-body"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full bg-primary px-3.5 py-1 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                Done
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
