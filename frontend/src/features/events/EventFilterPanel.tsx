import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { IconType } from 'react-icons'
import { FiBookOpen, FiCalendar, FiCheck, FiChevronDown, FiGrid, FiLayers, FiRotateCcw, FiSearch, FiSliders, FiX } from 'react-icons/fi'
import { cn, easeSmooth } from '@/lib'
import { activeCount } from './eventFilters'
import type { EventFilters } from './eventFilters'

export interface FacetOption<T extends string = string> {
  value: T
  label: string
  /** Events this choice would show, with the other filters as they are. */
  count: number
}

/** Options under a heading, e.g. the departments of one stream ("Arts"); no heading for a group on its own. */
export interface FacetGroup {
  id: string
  label?: string
  options: FacetOption[]
}

interface EventFilterPanelProps {
  query: string
  onQueryChange: (query: string) => void
  filters: EventFilters
  onChange: (filters: EventFilters) => void
  onReset: () => void
  categories: FacetOption[]
  years: FacetOption[]
  departments: FacetGroup[]
  shown: number
  total: number
  /** Shown in the phone drawer: a close button in the header. */
  onClose?: () => void
  className?: string
}

/**
 * The Events page's filter panel, light throughout: a header with the number of events shown and a Reset link, a
 * search box, then one collapsible group per filter: Academic year as a drop-down list (one of the last five years),
 * Department as a drop-down of check boxes grouped by stream (any number of departments), Category as check boxes,
 * Date as From and To date boxes. Every choice shows how many events it would give.
 * The panel scrolls with a slim brand-blue scrollbar instead of the browser's default one.
 */
export function EventFilterPanel({
  query,
  onQueryChange,
  filters,
  onChange,
  onReset,
  categories,
  years,
  departments,
  shown,
  total,
  onClose,
  className,
}: EventFilterPanelProps) {
  const active = activeCount(filters) + (query.trim() ? 1 : 0)

  const toggle = (key: 'categories' | 'departments', value: string) => {
    const list = filters[key]
    onChange({ ...filters, [key]: list.includes(value) ? list.filter((item) => item !== value) : [...list, value] })
  }

  return (
    <div className={cn('flex flex-col overflow-hidden rounded-lg bg-white shadow-lg shadow-primary/5 ring-1 ring-line', className)}>
      {/* A thin brand-gradient line along the top, then the header. */}
      <span aria-hidden className="h-1 shrink-0 bg-linear-to-r from-primary to-secondary" />
      <div className="flex shrink-0 items-center gap-3 border-b border-line px-5 py-4">
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-md bg-primary/10 text-lg text-primary">
          <FiSliders />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-heading">Filter events</h2>
          <p aria-live="polite" className="text-xs text-body">
            {shown} of {total} events
          </p>
        </div>
        <div className="ml-auto flex items-center gap-1">
          {active > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/8"
            >
              <FiRotateCcw aria-hidden />
              Reset
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close filters"
              className="grid size-8 place-items-center rounded-full border border-line text-base text-heading transition-colors hover:border-primary hover:text-primary"
            >
              <FiX aria-hidden />
            </button>
          )}
        </div>
      </div>

      <div className="scrollbar-slim min-h-0 flex-1 divide-y divide-line overflow-y-auto overscroll-contain">
        {/* Search, at the top of the filters. */}
        <div className="px-5 py-4">
          <div className="relative">
            <input
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search events"
              aria-label="Search events by name, venue or topic"
              className="peer h-10 w-full rounded-md border border-line bg-surface/60 pr-3 pl-10 text-sm text-heading transition-colors placeholder:text-body/70 focus:border-primary focus:bg-white focus:outline-none"
            />
            {/* After the input so it can follow the input's focus (peer-focus). */}
            <FiSearch
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-body transition-colors peer-focus:text-primary"
            />
          </div>
        </div>

        <FilterGroup title="Academic year" icon={FiBookOpen} selected={filters.year ? 1 : 0}>
          <SelectOption
            label="Academic year"
            allLabel="All academic years"
            value={filters.year}
            options={years}
            onChange={(year) => onChange({ ...filters, year })}
          />
        </FilterGroup>

        <FilterGroup title="Department" icon={FiLayers} selected={filters.departments.length}>
          <DepartmentPicker
            groups={departments}
            selected={filters.departments}
            onToggle={(value) => toggle('departments', value)}
            onClear={() => onChange({ ...filters, departments: [] })}
          />
        </FilterGroup>

        <FilterGroup title="Category" icon={FiGrid} selected={filters.categories.length}>
          <ul className="space-y-0.5">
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
        </FilterGroup>

        <FilterGroup title="Date" icon={FiCalendar} selected={filters.from || filters.to ? 1 : 0}>
          <div className="grid grid-cols-2 gap-2">
            <DateField label="From" value={filters.from} max={filters.to || undefined} onChange={(from) => onChange({ ...filters, from })} />
            <DateField label="To" value={filters.to} min={filters.from || undefined} onChange={(to) => onChange({ ...filters, to })} />
          </div>
        </FilterGroup>
      </div>
    </div>
  )
}

interface FilterGroupProps {
  title: string
  icon: IconType
  /** How many of its choices are made, shown as a badge beside the title. */
  selected: number
  children: ReactNode
}

/** One filter: a heading button that folds the group away, with a badge for the choices made in it. */
function FilterGroup({ title, icon: Icon, selected, children }: FilterGroupProps) {
  const [open, setOpen] = useState(true)
  const bodyId = useId()

  return (
    <section>
      <h3>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={bodyId}
          className="group flex w-full items-center gap-2.5 px-5 py-3.5 text-left text-sm font-semibold text-heading transition-colors hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
        >
          <Icon aria-hidden className="shrink-0 text-primary" />
          {title}
          {selected > 0 && (
            <span className="rounded-full bg-primary px-1.5 py-0.5 text-[0.65rem] leading-none font-bold text-white">{selected}</span>
          )}
          <FiChevronDown
            aria-hidden
            className={cn('ml-auto shrink-0 text-body transition-transform duration-300', open && 'rotate-180')}
          />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={bodyId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: easeSmooth }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

interface SelectOptionProps {
  label: string
  /** The first entry, which clears the choice, e.g. "All departments". */
  allLabel: string
  value: string
  options: FacetOption[]
  onChange: (value: string) => void
}

/** A drop-down list for a one-choice filter, each entry with its number of events. */
export function SelectOption({ label, allLabel, value, options, onChange }: SelectOptionProps) {
  const total = options.reduce((sum, option) => sum + option.count, 0)
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        className={cn(
          'h-10 w-full cursor-pointer appearance-none truncate rounded-md border bg-white pr-9 pl-3 text-sm transition-colors focus:border-primary focus:outline-none',
          value ? 'border-primary font-medium text-primary' : 'border-line text-heading hover:border-primary',
        )}
      >
        <option value="">
          {allLabel} ({total})
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label} ({option.count})
          </option>
        ))}
      </select>
      <FiChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-body" />
    </div>
  )
}

interface DepartmentPickerProps {
  groups: FacetGroup[]
  selected: string[]
  onToggle: (value: string) => void
  onClear: () => void
}

/**
 * The departments as a drop-down: a box naming the choice ("All departments", "Commerce", "Commerce +2") that opens,
 * in place beneath it, a list of check boxes grouped by stream with a box to find a department by name. It opens
 * in place rather than floating, so the panel's own scrolling never cuts it off.
 */
function DepartmentPicker({ groups, selected, onToggle, onClear }: DepartmentPickerProps) {
  const [open, setOpen] = useState(false)
  const listId = useId()

  const summary =
    selected.length === 0 ? 'All departments' : selected.length === 1 ? selected[0] : `${selected[0]} +${selected.length - 1}`

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={listId}
        className={cn(
          'flex h-10 w-full items-center gap-2 rounded-md border bg-white pr-3 pl-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          selected.length > 0 ? 'border-primary font-medium text-primary' : 'border-line text-heading hover:border-primary',
          open && 'border-primary',
        )}
      >
        <span className="min-w-0 flex-1 truncate">{summary}</span>
        <FiChevronDown aria-hidden className={cn('shrink-0 text-body transition-transform duration-300', open && 'rotate-180')} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={listId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: easeSmooth }}
            className="overflow-hidden"
          >
            <div className="mt-2 overflow-hidden rounded-md ring-1 ring-line">
              <DepartmentChecklist groups={groups} selected={selected} onToggle={onToggle} />

              <div className="flex items-center justify-between border-t border-line bg-surface/50 px-3 py-2">
                <button
                  type="button"
                  onClick={onClear}
                  disabled={selected.length === 0}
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

interface DepartmentChecklistProps {
  groups: FacetGroup[]
  selected: string[]
  onToggle: (value: string) => void
}

/**
 * The departments as check boxes grouped by stream, under a box to find a department by name. The inside of the
 * department drop-downs on the Events and Announcements pages.
 */
export function DepartmentChecklist({ groups, selected, onToggle }: DepartmentChecklistProps) {
  const [find, setFind] = useState('')
  const term = find.trim().toLowerCase()
  const shownGroups = groups
    .map((group) => ({ ...group, options: group.options.filter((option) => option.label.toLowerCase().includes(term)) }))
    .filter((group) => group.options.length > 0)

  return (
    <>
      <div className="relative border-b border-line">
        <input
          type="search"
          value={find}
          onChange={(event) => setFind(event.target.value)}
          placeholder="Find a department"
          aria-label="Find a department"
          className="peer h-9 w-full bg-surface/60 pr-3 pl-9 text-xs text-heading placeholder:text-body/70 focus:bg-white focus:outline-none"
        />
        <FiSearch
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-body peer-focus:text-primary"
        />
      </div>

      <div className="scrollbar-slim max-h-64 overflow-y-auto overscroll-contain px-3 py-2">
        {shownGroups.length === 0 ? (
          <p className="py-3 text-center text-xs">No department by that name.</p>
        ) : (
          shownGroups.map((group) => (
            <div key={group.id} className="py-1">
              {group.label && (
                <p className="px-0.5 pt-1 pb-1 text-[0.65rem] font-bold tracking-wider text-body/80 uppercase">{group.label}</p>
              )}
              <ul className="space-y-0.5">
                {group.options.map((option) => (
                  <li key={option.value}>
                    <CheckOption
                      option={option}
                      checked={selected.includes(option.value)}
                      onChange={() => onToggle(option.value)}
                      allowEmpty
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </>
  )
}

interface CheckOptionProps {
  option: FacetOption
  checked: boolean
  onChange: () => void
  /** Keeps a choice with no events selectable (e.g. a department that has none yet), only its count faded. */
  allowEmpty?: boolean
}

/** A check box row: a rounded box that fills with the brand gradient, the name, and the number of events. */
export function CheckOption({ option, checked, onChange, allowEmpty = false }: CheckOptionProps) {
  const empty = option.count === 0 && !checked && !allowEmpty
  return (
    <label
      className={cn(
        'group -mx-2 flex items-center gap-3 rounded-md px-2 py-1.5 transition-colors',
        empty ? 'cursor-not-allowed opacity-45' : 'cursor-pointer hover:bg-surface',
      )}
    >
      <input type="checkbox" checked={checked} onChange={onChange} disabled={empty} className="peer sr-only" />
      <span
        aria-hidden
        className={cn(
          'grid size-4.5 shrink-0 place-items-center rounded-[5px] border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary',
          checked ? 'border-transparent bg-linear-to-br from-primary to-secondary text-white' : 'border-body/40 bg-white group-hover:border-primary',
        )}
      >
        {checked && <FiCheck className="text-[0.7rem] stroke-3" />}
      </span>
      <span className={cn('min-w-0 flex-1 text-sm', checked ? 'font-medium text-heading' : 'text-body group-hover:text-heading')}>
        {option.label}
      </span>
      <Count value={option.count} active={checked} />
    </label>
  )
}

interface DateFieldProps {
  label: string
  value: string
  min?: string
  max?: string
  onChange: (value: string) => void
}

export function DateField({ label, value, min, max, onChange }: DateFieldProps) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 block text-[0.7rem] font-semibold tracking-wide text-body uppercase">{label}</span>
      <input
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 w-full rounded-md border border-line bg-white px-2 text-xs text-heading focus:border-primary focus:outline-none"
      />
    </label>
  )
}

/** The number of events beside a choice. */
function Count({ value, active }: { value: number; active: boolean }) {
  return (
    <span
      className={cn(
        'min-w-6 shrink-0 rounded-full px-1.5 py-0.5 text-center text-[0.7rem] font-semibold',
        active ? 'bg-primary/10 text-primary' : 'bg-surface text-body',
      )}
    >
      {value}
    </span>
  )
}
