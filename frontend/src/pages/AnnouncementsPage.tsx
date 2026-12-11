import { useParams } from 'react-router'
import { PageHeader, Section } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { AnnouncementDirectory } from '@/features/announcements'
import { useDocumentTitle } from '@/hooks'

/**
 * /announcements - every announcement as a small card, newest first, under a filter bar (search, academic year, department,
 * category, date) like the Events page's filters. /announcements/:id opens the same page at that announcement. The
 * announcements are the ones the home page's noticeboard shows under its Announcements tab.
 */
export function AnnouncementsPage() {
  const { home, institute } = useSite()
  const { id } = useParams()
  useDocumentTitle(`Announcements | ${institute.name}`)

  return (
    <>
      <PageHeader title="Announcements" trail={[]} current="Announcements" imageUrl="/images/hero/excellence.webp" />
      <Section>
        <AnnouncementDirectory announcements={home.notices.announcements.items} newLabel={home.notices.newLabel} focusId={id} />
      </Section>
    </>
  )
}
