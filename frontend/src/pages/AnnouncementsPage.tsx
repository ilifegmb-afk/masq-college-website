import { motion } from 'motion/react'
import { FiBell, FiClipboard } from 'react-icons/fi'
import { useParams } from 'react-router'
import { PageHeader, Section } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { AnnouncementDirectory, NoticeboardDirectory, NoticeTabs } from '@/features/announcements'
import type { NoticeTab, NoticeTabId } from '@/features/announcements'
import { useDocumentTitle, usePrefersReducedMotion } from '@/hooks'
import { easeSmooth } from '@/lib'

/**
 * /announcements and /noticeboard - one page with two tabs, the two halves of the home page's noticeboard card (whose
 * "View All" links open them):
 * - Announcements: every announcement as a small card, newest first, under a filter bar (search, academic year,
 *   department, category, date) like the Events page's filters. /announcements/:id opens it at that announcement.
 * - Noticeboard: every notice as a row, under a search box and the group buttons (All, Student, Staff, Downloads).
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
          {tab === 'noticeboard' ? (
            <NoticeboardDirectory notices={noticeboard.items} groups={noticeboard.groups} newLabel={newLabel} />
          ) : (
            <AnnouncementDirectory announcements={announcements.items} newLabel={newLabel} focusId={id} />
          )}
        </motion.div>
      </Section>
    </>
  )
}
