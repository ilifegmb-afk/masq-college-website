import { FiCalendar } from 'react-icons/fi'
import { useFormatters } from '@/hooks'
import { cn } from '@/lib'

interface CalendarSidebarProps {
  /** e.g. "2026-2027" */
  year: string
  months: string[]
  activeMonth: string
  /** The month today falls in, when it is part of this academic year. */
  currentMonth?: string
  onSelect: (month: string) => void
}

/**
 * The months of the academic year (June to May) under the title "2026-2027 Academic Calendar". The open month is a
 * solid blue button; the current month is tagged "Now". On desktop it is a column beside the calendar; on smaller
 * screens it sits above it, with the months in a grid of short names.
 */
export function CalendarSidebar({ year, months, activeMonth, currentMonth, onSelect }: CalendarSidebarProps) {
  const { dateAs } = useFormatters()

  return (
    <nav
      aria-label="Months of the academic year"
      // Sticky on desktop only where the screen is tall enough to show every month.
      className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm lg:top-20 lg:[@media(min-height:44rem)]:sticky"
    >
      <div className="flex items-center gap-3 bg-linear-to-br from-primary to-secondary px-5 py-4 text-white">
        <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15 text-xl">
          <FiCalendar />
        </span>
        <h2 className="text-white">
          <span className="block text-xl leading-tight font-bold">{year}</span>
          <span className="block text-sm font-medium text-white/85">Academic Calendar</span>
        </h2>
      </div>

      <ul className="grid grid-cols-3 gap-1.5 p-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-1 lg:gap-1">
        {months.map((month) => {
          const active = month === activeMonth
          const current = month === currentMonth

          return (
            <li key={month}>
              <button
                type="button"
                onClick={() => onSelect(month)}
                aria-pressed={active}
                aria-label={`${dateAs(month, { month: 'long', year: 'numeric' })}${current ? ', this month' : ''}`}
                className={cn(
                  'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                  active ? 'bg-primary text-white shadow-md shadow-primary/25' : 'text-heading hover:bg-surface',
                )}
              >
                <span aria-hidden className="flex items-center gap-2">
                  <span className="lg:hidden">{dateAs(month, { month: 'short' })}</span>
                  <span className="hidden lg:inline">{dateAs(month, { month: 'long' })}</span>
                  {current && (
                    <span
                      className={cn(
                        'hidden rounded-full px-1.5 py-px text-[0.6rem] font-bold tracking-wide uppercase lg:inline',
                        active ? 'bg-white/20 text-white' : 'bg-primary/10 text-primary',
                      )}
                    >
                      Now
                    </span>
                  )}
                </span>
                <span aria-hidden className={cn('text-xs', active ? 'text-white/80' : 'text-body')}>
                  {month.slice(0, 4)}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
