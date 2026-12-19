import { useEffect, useId, useRef } from 'react'
import { motion } from 'motion/react'
import { FiArrowRight, FiCalendar, FiChevronDown } from 'react-icons/fi'
import { ScrollHint } from '@/components/ui'
import { useFormatters, usePrefersReducedMotion, useScrollHint } from '@/hooks'
import { cn, easeSmooth, pillSpring } from '@/lib'
import type { AcademicYear } from '@/types/calendar'

interface CalendarSidebarProps {
  /** Every academic year with a calendar, the latest first. */
  years: AcademicYear[]
  /** The academic year shown, e.g. "2026-2027". */
  year: string
  onYearChange: (year: string) => void
  months: string[]
  activeMonth: string
  /** The month today falls in, when it is part of this academic year. */
  currentMonth?: string
  onSelect: (month: string) => void
}

/** "2026-2027" -> "2026 – 2027" */
const yearLabel = (year: string) => year.replace('-', ' – ')

/**
 * The months of the academic year (June to May), in the site's side menu design (as SideNavLayout): a panel in the
 * navy-to-blue gradient with "Academic Calendar" and the academic year (a dropdown, when there are several years) over
 * the months. The months share the panel's height evenly, each in three lined-up columns: a small tile with its short
 * name, its full name with the year under it, and at the end "Now" on the current month or an arrow on the open one.
 * The open month has the white highlight, which slides from month to month, and its tile turns brand-gradient; a large
 * faint calendar outline turns into place in the bottom corner. Where the panel is short (under 39rem; it is a size
 * container, see AcademicCalendarView), the heading is left out and each month takes one line, so all twelve fit. On phones the year sits over a slim strip of months
 * you can swipe through, kept centred on the open month.
 */
export function CalendarSidebar({ years, year, onYearChange, months, activeMonth, currentMonth, onSelect }: CalendarSidebarProps) {
  const { dateAs } = useFormatters()
  const reducedMotion = usePrefersReducedMotion()
  const yearId = useId()
  const listRef = useRef<HTMLUListElement>(null)
  // Phones: the months are a row that scrolls sideways; fade the edges with months past them and hint at the swipe.
  const { more, fade } = useScrollHint(listRef)

  // On phones the months are a row you swipe through: keep the open one centred. Only the row scrolls, never the page.
  // On desktop the list does not scroll, so this does nothing there.
  useEffect(() => {
    const list = listRef.current
    const open = list?.querySelector('[aria-pressed="true"]')
    if (!list || !open || list.scrollWidth <= list.clientWidth) return
    const listBox = list.getBoundingClientRect()
    const openBox = open.getBoundingClientRect()
    list.scrollBy({
      left: openBox.left - listBox.left - (listBox.width - openBox.width) / 2,
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }, [activeMonth, reducedMotion])

  return (
    <nav
      aria-label="Months of the academic year"
      // As tall as the calendar beside it on desktop (the page fits the screen, so there is nothing to stick to).
      className="side-nav-surface relative isolate flex flex-col overflow-clip rounded-lg p-1.5 shadow-xl shadow-primary/20 lg:h-full lg:p-3"
    >
      {/* Decoration, behind everything else in the panel (desktop only). The calendar outline gets a new key for each
          month, so it turns into place again whenever the month changes. */}
      <span aria-hidden className="side-nav-dots pointer-events-none absolute inset-0 -z-10 hidden lg:block" />
      <motion.span
        key={activeMonth}
        aria-hidden
        initial={{ opacity: 0, rotate: -40, scale: 0.8 }}
        animate={{ opacity: 1, rotate: -12, scale: 1 }}
        transition={{ duration: 0.7, ease: easeSmooth }}
        className="pointer-events-none absolute -right-10 -bottom-10 -z-10 hidden text-[11rem] text-white/6 lg:block"
      >
        <FiCalendar />
      </motion.span>

      {/* The heading (desktop, where the panel is tall enough) and the academic year, set off from the months by a
          thin line: on desktop the label over a full-width dropdown, on phones the two side by side. The page's own
          heading (h1) is elsewhere, so this one is hidden from screen readers. */}
      <div className="px-2 pt-1 pb-2 lg:mb-1.5 lg:border-b lg:border-white/12 lg:px-1.5 lg:pt-0.5 lg:pb-3">
        <p aria-hidden className="mb-3 hidden text-base font-semibold text-white [@container(min-height:39rem)]:block">
          Academic Calendar
        </p>
        <div className="flex items-center justify-between gap-3 lg:block">
          <label
            htmlFor={yearId}
            className="text-[0.65rem] font-semibold tracking-[0.16em] whitespace-nowrap text-white/65 uppercase lg:mb-1.5 lg:block"
          >
            Academic year
          </label>
          {years.length > 1 ? (
            <span className="relative lg:block">
              <select
                id={yearId}
                value={year}
                onChange={(event) => onYearChange(event.target.value)}
                className="cursor-pointer appearance-none rounded-md bg-white/10 py-1.5 pr-8 pl-3 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:w-full"
              >
                {years.map((option) => (
                  <option key={option.year} value={option.year} className="text-heading">
                    {yearLabel(option.year)}
                  </option>
                ))}
              </select>
              <FiChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-white/80" />
            </span>
          ) : (
            <output id={yearId} className="text-sm font-semibold text-white">
              {yearLabel(year)}
            </output>
          )}
        </div>
      </div>

      {/* The months: a row on phones, a column sharing the panel's height evenly on desktop. */}
      <div className="relative lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
        {/* isolate: the highlight (layer 1) and the labels (layer 2) stack only within this list. */}
        <ul
          ref={listRef}
          style={fade}
          className="isolate flex gap-1 overflow-x-auto scrollbar-none lg:flex-1 lg:flex-col lg:gap-0.5 lg:overflow-visible [&::-webkit-scrollbar]:hidden"
        >
          {months.map((month) => {
            const active = month === activeMonth
            const current = month === currentMonth
            const shortName = dateAs(month, { month: 'short' })

            return (
              <li key={month} className="shrink-0 lg:flex lg:flex-1">
                <button
                  type="button"
                  onClick={() => onSelect(month)}
                  aria-pressed={active}
                  aria-label={`${dateAs(month, { month: 'long', year: 'numeric' })}${current ? ', this month' : ''}`}
                  className={cn(
                    'group relative flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3.5 py-2.5 text-left text-sm font-medium whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:gap-3 lg:px-2 lg:py-0.5',
                    active ? 'text-heading' : 'text-white/85 hover:bg-white/10 hover:text-white',
                  )}
                >
                  {/* The white highlight. It is one shared element (layoutId), so it slides from month to month, over
                      the other months but under every label. */}
                  {active && (
                    <motion.span
                      layoutId="calendar-month-highlight"
                      transition={pillSpring}
                      aria-hidden
                      className="absolute inset-0 z-1 rounded-md bg-white shadow-lg shadow-heading/30"
                    />
                  )}

                  {/* Desktop: the short name in a small glassy tile, which turns brand-gradient on the open month. */}
                  <span
                    aria-hidden
                    className={cn(
                      'relative z-2 hidden size-7 shrink-0 place-items-center rounded-md text-[0.55rem] font-bold tracking-wider uppercase transition-colors duration-300 lg:grid [@container(max-height:38.9375rem)]:size-6 [@container(max-height:38.9375rem)]:text-[0.5rem]',
                      active
                        ? 'bg-linear-to-br from-primary to-secondary text-white shadow-md shadow-primary/30'
                        : 'bg-white/10 ring-1 ring-white/15 group-hover:bg-white/15',
                    )}
                  >
                    {shortName}
                  </span>

                  <span aria-hidden className="relative z-2 min-w-0 lg:flex-1">
                    {/* Phones: "Jun 2026" on one line. */}
                    <span className="lg:hidden">
                      {shortName} {month.slice(0, 4)}
                    </span>
                    {/* Desktop: the full name, with the year under it (beside it in a short panel, so the twelve months
                        fit beside the calendar). */}
                    <span className="hidden text-sm leading-4.5 [@container(max-height:38.9375rem)]:inline [@container(min-height:39rem)]:block">
                      {dateAs(month, { month: 'long' })}
                    </span>
                    <span
                      className={cn(
                        'hidden text-[0.68rem] leading-4 [@container(max-height:38.9375rem)]:ml-1.5 [@container(max-height:38.9375rem)]:inline [@container(min-height:39rem)]:block',
                        active ? 'text-body' : 'text-white/55',
                      )}
                    >
                      {month.slice(0, 4)}
                    </span>
                  </span>

                  {/* The end column, the same width on every month so they line up: "Now" on the current month,
                      otherwise an arrow, always there on the open month and sliding in on hover on the others. */}
                  <span aria-hidden className="relative z-2 flex shrink-0 justify-end lg:w-10">
                    {current ? (
                      <span
                        className={cn(
                          'rounded-full px-1.5 py-px text-[0.6rem] font-bold tracking-wide uppercase',
                          active ? 'bg-primary/10 text-primary' : 'bg-white/15 text-white',
                        )}
                      >
                        Now
                      </span>
                    ) : (
                      <FiArrowRight
                        className={cn(
                          'hidden transition duration-300 lg:block',
                          active ? 'text-primary' : '-translate-x-1.5 opacity-0 group-hover:translate-x-0 group-hover:opacity-70',
                        )}
                      />
                    )}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <ScrollHint show={more} onDark className="lg:hidden" />
      </div>
    </nav>
  )
}
