import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { FiArrowRight, FiCalendar } from 'react-icons/fi'
import { ScrollHint } from '@/components/ui'
import { useFormatters, usePrefersReducedMotion, useScrollHint } from '@/hooks'
import { cn, easeSmooth, pillSpring } from '@/lib'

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
 * The months of the academic year (June to May), in the site's side menu design (as SideNavLayout): a panel in the
 * navy-to-blue gradient with the year and "Academic Calendar" over the months. Each month has a small tile with its
 * short name, its full name with the year under it, and "Now" on the current month. The open month has the white
 * highlight, which slides from month to month, its tile turns brand-gradient and an arrow ends it; a large faint
 * calendar outline turns into place in the bottom corner. On phones the panel is a slim gradient strip of months you
 * can swipe through, kept centred on the open month.
 */
export function CalendarSidebar({ year, months, activeMonth, currentMonth, onSelect }: CalendarSidebarProps) {
  const { dateAs } = useFormatters()
  const reducedMotion = usePrefersReducedMotion()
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
      // Sticky on desktop only where the screen is tall enough to show every month.
      className="side-nav-surface relative isolate overflow-clip rounded-lg p-1.5 shadow-xl shadow-primary/20 lg:top-20 lg:p-4 lg:[@media(min-height:52rem)]:sticky"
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

      {/* Screen readers already hear the menu's name from aria-label, so this visible heading is hidden from them. */}
      <div aria-hidden className="hidden px-2 pt-1 pb-4 lg:block">
        <p className="text-xs font-semibold tracking-[0.18em] text-white/60 uppercase">{year}</p>
        <p className="mt-1.5 text-lg font-semibold text-white">Academic Calendar</p>
      </div>

      {/* isolate: the highlight (layer 1) and the labels (layer 2) stack only within this list. */}
      <ul
        ref={listRef}
        style={fade}
        className="isolate flex gap-1 overflow-x-auto scrollbar-none lg:flex-col lg:overflow-visible [&::-webkit-scrollbar]:hidden"
      >
        {months.map((month) => {
          const active = month === activeMonth
          const current = month === currentMonth
          const shortName = dateAs(month, { month: 'short' })

          return (
            <li key={month} className="shrink-0">
              <button
                type="button"
                onClick={() => onSelect(month)}
                aria-pressed={active}
                aria-label={`${dateAs(month, { month: 'long', year: 'numeric' })}${current ? ', this month' : ''}`}
                className={cn(
                  'group relative flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3.5 py-2.5 text-left text-sm font-medium whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:gap-3 lg:px-2.5 lg:py-1.5',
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
                    'relative z-2 hidden size-9 shrink-0 place-items-center rounded-md text-[0.6rem] font-bold tracking-wider uppercase transition-colors duration-300 lg:grid',
                    active
                      ? 'bg-linear-to-br from-primary to-secondary text-white shadow-md shadow-primary/30'
                      : 'bg-white/10 ring-1 ring-white/15 group-hover:bg-white/15',
                  )}
                >
                  {shortName}
                </span>

                <span aria-hidden className="relative z-2 min-w-0">
                  {/* Phones: "Jun 2026" on one line. */}
                  <span className="lg:hidden">
                    {shortName} {month.slice(0, 4)}
                  </span>
                  {/* Desktop: the full name, with the year under it. */}
                  <span className="hidden leading-tight lg:block">{dateAs(month, { month: 'long' })}</span>
                  <span className={cn('hidden text-xs leading-tight lg:block', active ? 'text-body' : 'text-white/55')}>
                    {month.slice(0, 4)}
                  </span>
                </span>

                {current && (
                  <span
                    aria-hidden
                    className={cn(
                      'relative z-2 rounded-full px-1.5 py-px text-[0.6rem] font-bold tracking-wide uppercase',
                      active ? 'bg-primary/10 text-primary' : 'bg-white/15 text-white',
                    )}
                  >
                    Now
                  </span>
                )}

                {/* An arrow at the end: always there on the open month, slides in on hover on the others. */}
                <FiArrowRight
                  aria-hidden
                  className={cn(
                    'relative z-2 ml-auto hidden shrink-0 transition duration-300 lg:block',
                    active ? 'text-primary' : '-translate-x-1.5 opacity-0 group-hover:translate-x-0 group-hover:opacity-70',
                  )}
                />
              </button>
            </li>
          )
        })}
      </ul>
      <ScrollHint show={more} onDark className="lg:hidden" />
    </nav>
  )
}
