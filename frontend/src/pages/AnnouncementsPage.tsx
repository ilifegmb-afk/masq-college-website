import { motion } from 'motion/react'
import { FiBell, FiClipboard } from 'react-icons/fi'
import { useParams } from 'react-router'
import { PageHeader, Section } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { AnnouncementDirectory, NoticeboardDirectory, NoticeTabs } from '@/features/announcements'
import type { NoticeTab, NoticeTabId } from '@/features/announcements'
import { useDocumentTitle, useNotices, usePrefersReducedMotion } from '@/hooks'
import { easeSmooth } from '@/lib'

/**
 * /announcements and /noticeboard - one page with two tabs, the two halves of the home page's noticeboard card (whose
 * "View All" links open them):
 * Each tab lists every switched-on entry of its list in the admin, expired ones too (the home page leaves those out).
 * - Announcements: every announcement as a small card, newest first, under a filter bar (search, academic year,
 *   department, category, date) like the Events page's filters. /announcements/:id opens it at that announcement.
 * - Noticeboard: every notice as a row, under a search box and the group buttons (All, Student, Staff, Downloads). A
 *   row opens the notice in the same popup as an announcement.
 * The banner's title follows the tab.
 */
export function AnnouncementsPage({ tab = 'announcements' }: { tab?: NoticeTabId }) {
  const { home, institute } = useSite()
  const { id } = useParams()
  const still = usePrefersReducedMotion()
  const { announcements, noticeboard, newLabel } = home.notices
  const tabs: NoticeTab[] = [
    { id: 'announcements', label: announcements.title, href: '/announcements', icon: FiBell },
    { id: 'noticeboard', label: noticeboard.title, href: '/noticeboard', icon: FiClipboard },
  ]
  const title = tab === 'noticeboard' ? noticeboard.title : announcements.title
  const { data: items, error, loading } = useNotices(tab)
  useDocumentTitle(`${title} | ${institute.name}`)

  return (
    <>
      <PageHeader title={title} trail={[]} current={title} imageUrl="/images/hero/excellence.webp" />
      <Section>
        <NoticeTabs tabs={tabs} active={tab} />

        {/* The new tab's list rises into place. The transform is dropped once it is there. */}
        <motion.div
          key={tab}
          initial={{ opacity: 0, transform: still ? 'none' : 'translateY(12px)' }}
          animate={{ opacity: 1, transform: 'translateY(0px)', transitionEnd: { transform: 'none' } }}
          transition={{ duration: 0.4, ease: easeSmooth }}
          className="mt-8 sm:mt-10"
        >
          {loading && <p>Loading...</p>}
          {error && <p>We could not load the {title.toLowerCase()}. Please try again.</p>}
          {items &&
            (tab === 'noticeboard' ? (
              <NoticeboardDirectory notices={items} groups={noticeboard.groups} newLabel={newLabel} />
            ) : (
              <AnnouncementDirectory announcements={items} newLabel={newLabel} focusId={id} />
            ))}
        </motion.div>
      </Section>
    </>
  )
}
