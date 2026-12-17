import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import type { IconType } from 'react-icons'
import { FiArrowRight } from 'react-icons/fi'
import { Link } from 'react-router'
import type { ScrollState } from '@/components/layout'
import { usePrefersReducedMotion, useScrollHint, useSplashGone } from '@/hooks'
import { cn, easeSmooth, pillSpring } from '@/lib'
import { ScrollHint } from './ScrollHint'

export interface SideNavItem {
  /** Last part of the address, e.g. "faculty" in /academics/departments/commerce/faculty */
  id: string
  label: string
  icon: IconType
}

interface SideNavLayoutProps {
  /** Name of the side menu for screen readers, e.g. "Department sections". */
  label: string
  /** Address of the first item; the other items add their id to it. */
  basePath: string
  items: SideNavItem[]
  activeId: string
  /** Content of the active item. */
  children: ReactNode
}

/**
 * Side menu on the left and the active section's content on the right.
 *
 * The menu is a panel in a navy-to-blue gradient (side-nav-surface in index.css) with slightly rounded corners. The
 * active button is a white highlight that slides from button to button, with its icon in a brand-gradient tile. A short
 * heading sits above the buttons, and a large faint outline of the active section's icon turns into place in the
 * bottom corner. On phones the panel becomes a slim gradient strip of buttons you can swipe through, above the content.
 * Switching sections also fades the new content in.
 */
export function SideNavLayout({ label, basePath, items, activeId, children }: SideNavLayoutProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  // Phones: the buttons are a row that scrolls sideways; fade the edges with buttons past them and hint at the swipe.
  const { more, fade } = useScrollHint(listRef)
  const keepScroll: ScrollState = { keepScroll: true }
  const splashGone = useSplashGone()
  const reducedMotion = usePrefersReducedMotion()
  const activeIndex = Math.max(0, items.findIndex((item) => item.id === activeId))
  const ActiveIcon = items[activeIndex].icon

  // Switching sections keeps the scroll position, but if the top of the content is above the window, bring it back into view.
  useEffect(() => {
    const panel = panelRef.current
    if (panel && panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ block: 'start' })
  }, [activeId])

  // On phones the buttons are a row you swipe through: centre the active one, so a page opened on a later section
  // (e.g. /student-corner/transport) does not start with its highlighted button out of sight. Only the row scrolls,
  // never the page. On desktop the list does not scroll, so this does nothing there.
  useEffect(() => {
    const list = listRef.current
    const current = list?.querySelector('[aria-current="page"]')
    if (!list || !current || list.scrollWidth <= list.clientWidth) return
    const listBox = list.getBoundingClientRect()
    const currentBox = current.getBoundingClientRect()
    list.scrollBy({
      left: currentBox.left - listBox.left - (listBox.width - currentBox.width) / 2,
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }, [activeId, reducedMotion])

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12">
      {/* min-w-0 lets the row of buttons scroll instead of widening the page on phones. */}
      <aside className="min-w-0">
        <nav
          aria-label={label}
          className="side-nav-surface relative isolate overflow-clip rounded-lg p-1.5 shadow-xl shadow-primary/20 lg:sticky lg:top-20 lg:p-4"
        >
          {/* Decoration, behind everything else in the panel (desktop only). The icon outline gets a new key for each
              section, so it turns into place again whenever the section changes. */}
          <span aria-hidden className="side-nav-dots pointer-events-none absolute inset-0 -z-10 hidden lg:block" />
          <motion.span
            key={activeId}
            aria-hidden
            initial={{ opacity: 0, rotate: -40, scale: 0.8 }}
            animate={{ opacity: 1, rotate: -12, scale: 1 }}
            transition={{ duration: 0.7, ease: easeSmooth }}
            className="pointer-events-none absolute -right-10 -bottom-10 -z-10 hidden text-[11rem] text-white/6 lg:block"
          >
            <ActiveIcon />
          </motion.span>

          {/* Screen readers already hear the menu's name from aria-label, so this visible heading is hidden from them. */}
          <div aria-hidden className="hidden px-2 pt-1 pb-4 lg:block">
            
            <p className="mt-1.5 text-lg font-semibold text-white capitalize">{label}</p>
          </div>

          {/* isolate: the highlight (layer 1) and the labels (layer 2) stack only within this list. */}
          <ul ref={listRef} style={fade} className="isolate flex gap-1 overflow-x-auto scrollbar-none lg:flex-col lg:overflow-visible [&::-webkit-scrollbar]:hidden">
            {items.map(({ id, label: itemLabel, icon: Icon }, index) => {
              const active = index === activeIndex
              const href = index === 0 ? basePath : `${basePath}/${id}`

              return (
                <li key={id} className="shrink-0">
                  <Link
                    to={href}
                    state={keepScroll}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'group relative flex items-center gap-2.5 rounded-md px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:gap-3 lg:px-2.5 lg:py-2 lg:whitespace-normal',
                      active ? 'text-heading' : 'text-white/85 hover:bg-white/10 hover:text-white',
                    )}
                  >
                    {/* The white highlight. It is one shared element (layoutId), so it slides from button to button,
                        over the other buttons but under every label. */}
                    {active && (
                      <motion.span
                        layoutId={`${basePath}-highlight`}
                        transition={pillSpring}
                        aria-hidden
                        className="absolute inset-0 z-1 rounded-md bg-white shadow-lg shadow-heading/30"
                      />
                    )}
                    {/* On desktop the icon sits in a small glassy tile, which turns brand-gradient on the active button. */}
                    <span
                      aria-hidden
                      className={cn(
                        'relative z-2 grid shrink-0 place-items-center text-lg transition-colors duration-300 lg:size-9 lg:rounded-md',
                        active
                          ? 'text-primary lg:bg-linear-to-br lg:from-primary lg:to-secondary lg:text-white lg:shadow-md lg:shadow-primary/30'
                          : 'lg:bg-white/10 lg:ring-1 lg:ring-white/15 lg:group-hover:bg-white/15',
                      )}
                    >
                      <Icon />
                    </span>
                    <span className="relative z-2">{itemLabel}</span>
                    {/* An arrow at the end: always there on the active button, slides in on hover on the others. */}
                    <FiArrowRight
                      aria-hidden
                      className={cn(
                        'relative z-2 ml-auto hidden shrink-0 transition duration-300 lg:block',
                        active ? 'text-primary' : '-translate-x-1.5 opacity-0 group-hover:translate-x-0 group-hover:opacity-70',
                      )}
                    />
                  </Link>
                </li>
              )
            })}
          </ul>
          <ScrollHint show={more} onDark className="lg:hidden" />
        </nav>
      </aside>

      <div ref={panelRef} className="min-w-0 scroll-mt-20">
        {/* A new key for each section, so the content fades in again whenever the section changes. A whole `transform`
            string, so the browser runs the rise; `none` once in place, so nothing fixed inside is positioned against
            this box. With reduced motion it only fades (MotionConfig does not cover `transform` strings). */}
        <motion.div
          key={activeId}
          initial={{ opacity: 0, transform: reducedMotion ? 'none' : 'translateY(12px)' }}
          animate={splashGone ? { opacity: 1, transform: 'translateY(0px)', transitionEnd: { transform: 'none' } } : undefined}
          transition={{ duration: 0.35, ease: easeSmooth }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  )
}
