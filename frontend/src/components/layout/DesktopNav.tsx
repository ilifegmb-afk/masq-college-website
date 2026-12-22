import { useMemo, useState, useSyncExternalStore } from 'react'
import type { FocusEvent } from 'react'
import { motion } from 'motion/react'
import { FiChevronDown, FiChevronRight } from 'react-icons/fi'
import { useLocation } from 'react-router'
import { AppLink } from '@/components/ui'
import { cn, pillSpring } from '@/lib'
import type { AcademicsPanelContent, NavItem } from '@/types/navigation'
import { AcademicsMenu } from './AcademicsMenu'
import { activeNavItems } from './activeNavItems'
import { NavBadge } from './NavBadge'
import { NavSearchInput } from './NavSearchInput'

/** Tailwind's xl breakpoint, from which the menu bar shows these entries (below it the header has a Menu button). */
const WIDE_SCREEN = '(min-width: 80rem)'

function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(WIDE_SCREEN)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const isWide = () => window.matchMedia(WIDE_SCREEN).matches

interface DesktopNavProps {
  items: NavItem[]
  /** Contents of the Academics panel, opened by the entry marked `panel: 'academics'`. */
  academicsPanel?: AcademicsPanelContent
}

export function DesktopNav({ items, academicsPanel }: DesktopNavProps) {
  // Re-mounting the list on every page change closes any dropdown that was left open.
  const { pathname, search, hash } = useLocation()
  const activeItems = useMemo(() => activeNavItems(items, { pathname, search, hash }), [items, pathname, search, hash])
  const wide = useSyncExternalStore(subscribeWide, isWide, () => true)

  // Below xl the menu is hidden anyway, so it is not built at all: some 300 elements less for a phone to build.
  if (!wide) return null

  return (
    // The top-level entries only fit in one row from the xl breakpoint (1280px); below it the header shows the menu button.
    // They are spread across the whole bar, up to the Login button.
    <nav aria-label="Main" className="hidden flex-1 self-stretch xl:block">
      <ul key={pathname} className="flex h-full items-center justify-between">
        {items.map((item, index) => (
          // Entries in the right half open their dropdowns towards the left, so they stay on screen.
          <DesktopNavItem
            key={item.id}
            item={item}
            activeItems={activeItems}
            level={0}
            alignRight={index >= items.length / 2}
            academicsPanel={academicsPanel}
          />
        ))}
      </ul>
    </nav>
  )
}

interface DesktopNavItemProps {
  item: NavItem
  /** The entries of the open page, which keep the hover colours. */
  activeItems: Set<NavItem>
  level: number
  /** Position inside its dropdown, used to stagger the items as the dropdown opens. */
  index?: number
  /** Whether the dropdown this item sits in is open. Top-level items are always shown. */
  parentOpen?: boolean
  /** Open the dropdown (and any flyouts inside it) towards the left instead of the right. */
  alignRight?: boolean
  academicsPanel?: AcademicsPanelContent
}

/**
 * Renders one menu entry; entries with children open a dropdown (or a flyout when nested).
 * Dropdowns stay mounted so they can animate both ways (a menu bar dropdown unfolds from the bar, a flyout slides); while closed they are
 * `invisible`, which also keeps their links out of the tab order and away from screen readers.
 */
function DesktopNavItem({
  item,
  activeItems,
  level,
  index = 0,
  parentOpen = true,
  alignRight = false,
  academicsPanel,
}: DesktopNavItemProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const children = item.children ?? []
  const hasChildren = children.length > 0
  const isRoot = level === 0
  const active = activeItems.has(item)

  // Entries marked "searchable" (e.g. Departments) only list the children that match the search box.
  const visibleChildren = children.filter((child) => child.label.toLowerCase().includes(search.trim().toLowerCase()))

  const handleBlur = (event: FocusEvent<HTMLLIElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }

  const linkClass = cn(
    isRoot
      ? 'relative isolate flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-1.5 text-[13px] font-medium text-heading transition-colors hover:text-primary'
      : 'group/link flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-body transition-colors hover:bg-primary/5 hover:text-primary',
    // The open page's entry; the gliding highlight takes over its background while the mouse is on it.
    active && 'text-primary',
    active && !(isRoot && open) && 'bg-primary/10',
  )

  // Top-level entries share one soft highlight (layoutId), which glides along the bar to the entry under the mouse.
  const hoverHighlight = isRoot && open && (
    <motion.span
      layoutId="main-menu-highlight"
      transition={pillSpring}
      aria-hidden
      className="absolute inset-0 -z-10 rounded-md bg-primary/5"
    />
  )

  // An entry marked as a panel opens a full menu panel instead of a dropdown (its children serve the phone menu).
  if (isRoot && item.panel === 'academics' && academicsPanel) {
    return <AcademicsMenu label={item.label} content={academicsPanel} className={linkClass} />
  }

  return (
    <li
      className={cn(
        'relative',
        isRoot && 'flex h-full items-center',
        // Items inside a dropdown fade and slide in one after another.
        // A thin line under each item of a dropdown, except the last: it spans the dropdown's full width (out over
        // its padding), solid in the middle and fading out only in the last 15% towards each corner.
        !isRoot &&
          'after:absolute after:-inset-x-2 after:bottom-0 after:h-px after:bg-[linear-gradient(to_right,transparent,var(--color-line)_15%,var(--color-line)_85%,transparent)] last:after:hidden',
        !isRoot && 'transition-[opacity,translate] duration-300 ease-smooth motion-reduce:transition-none',
        !isRoot && (parentOpen ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0'),
      )}
      style={!isRoot && parentOpen ? { transitionDelay: `${40 + index * 35}ms` } : undefined}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={handleBlur}
    >
      {hasChildren ? (
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="true"
          onClick={() => setOpen((value) => !value)}
          className={cn(linkClass, isRoot && open && 'text-primary')}
        >
          {hoverHighlight}
          <span className={cn(!isRoot && 'flex-1')}>{item.label}</span>
          {isRoot ? (
            <FiChevronDown
              aria-hidden
              className={cn('transition-transform duration-300 ease-smooth motion-reduce:transition-none', open && 'rotate-180')}
            />
          ) : (
            <FiChevronRight aria-hidden />
          )}
        </button>
      ) : (
        <AppLink href={item.href ?? '#'} {...(item.newTab && { target: '_blank', rel: 'noopener noreferrer' })} aria-current={active ? 'page' : undefined} className={linkClass}>
          {hoverHighlight}
          <span>{item.label}</span>
          {item.badge && <NavBadge>{item.badge}</NavBadge>}
        </AppLink>
      )}

      {hasChildren && (
        <ul
          className={cn(
            'absolute z-50 min-w-56 rounded-xl border border-line bg-white p-2 shadow-xl',
            'transition-[opacity,translate,scale,visibility] duration-300 ease-smooth motion-reduce:transition-none',
            // Under the menu bar it hangs from the bar: square top corners, no top line, tucked up a little.
            isRoot ? 'top-full -mt-1 origin-top rounded-t-none border-t-0' : 'top-0 -mt-2',
            isRoot && (alignRight ? 'right-0' : 'left-0'),
            !isRoot && (alignRight ? 'right-full' : 'left-full'),
            open
              ? 'visible translate-x-0 scale-y-100 opacity-100'
              : cn('invisible opacity-0', isRoot ? 'scale-y-0' : alignRight ? 'translate-x-2' : '-translate-x-2'),
          )}
        >
          {item.searchable && (
            <li className="mb-1">
              <NavSearchInput label={item.label} value={search} onChange={setSearch} />
            </li>
          )}
          {visibleChildren.map((child, childIndex) => (
            <DesktopNavItem
              key={child.id}
              item={child}
              activeItems={activeItems}
              level={level + 1}
              index={childIndex}
              parentOpen={open}
              alignRight={alignRight}
            />
          ))}
          {visibleChildren.length === 0 && <li className="px-3 py-2 text-sm">No matches found</li>}
        </ul>
      )}
    </li>
  )
}
