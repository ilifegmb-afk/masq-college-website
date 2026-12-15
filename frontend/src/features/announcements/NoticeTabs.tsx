import { motion } from 'motion/react'
import type { IconType } from 'react-icons'
import { Link } from 'react-router'
import type { ScrollState } from '@/components/layout'
import { cn, pillSpring } from '@/lib'

export type NoticeTabId = 'announcements' | 'noticeboard'

export interface NoticeTab {
  id: NoticeTabId
  label: string
  /** The tab's own address, e.g. /noticeboard. */
  href: string
  icon: IconType
}

const keepScroll: ScrollState = { keepScroll: true }

/**
 * The two tabs at the top of the Announcements page: Announcements and Noticeboard. Each is a page of its own
 * (/announcements, /noticeboard), so the home page's "View All" links open the right one; switching keeps the scroll
 * position. The chosen tab's brand-gradient pill slides across (one shared element, see layoutId). On phones the two
 * tabs share the full width.
 */
export function NoticeTabs({ tabs, active }: { tabs: NoticeTab[]; active: NoticeTabId }) {
  return (
    <nav aria-label="Notices" className="flex justify-center">
      {/* isolate: the pill (-z-10) sits above the white track but under the tab's text. */}
      <ul className="isolate flex w-full gap-1 rounded-full bg-white p-1.5 shadow-lg shadow-primary/5 ring-1 ring-line sm:w-auto">
        {tabs.map(({ id, label, href, icon: Icon }) => {
          const current = id === active
          return (
            <li key={id} className="flex-1 sm:flex-none">
              <Link
                to={href}
                state={keepScroll}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'relative flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-8 sm:text-base',
                  current ? 'text-white' : 'text-heading hover:bg-primary/5 hover:text-primary',
                )}
              >
                {current && (
                  <motion.span
                    layoutId="notice-tab-pill"
                    transition={pillSpring}
                    aria-hidden
                    className="absolute inset-0 -z-10 rounded-full bg-linear-to-r from-primary to-secondary shadow-md shadow-primary/30"
                  />
                )}
                <Icon aria-hidden className="shrink-0" />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
