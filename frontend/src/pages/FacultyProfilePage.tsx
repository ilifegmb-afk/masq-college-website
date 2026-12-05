import { useParams } from 'react-router'
import { FullPageMessage, PageHeader, Section } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { FacultyProfile } from '@/features/faculty'
import { useDocumentTitle, useStaffProfile } from '@/hooks'
import { NotFoundPage } from './NotFoundPage'

/**
 * /faculty/:id - the profile of a teacher, library staff or placement team member, opened from "View details" on a
 * faculty card.
 */
export function FacultyProfilePage() {
  const { id = '' } = useParams()
  const { institute } = useSite()
  const { data: member, error, loading } = useStaffProfile(id)

  useDocumentTitle(member ? `${member.name} | ${institute.name}` : undefined)

  if (loading) return <FullPageMessage fill="section" title="Loading..." />
  if (error) {
    return <FullPageMessage fill="section" title="Something went wrong" description="We could not load this profile. Please try again." />
  }
  if (!member) return <NotFoundPage />

  return (
    <>
      <PageHeader
        title={member.name}
        trail={member.unit.trail}
        current={member.name}
        imageUrl={member.unit.imageUrl}
      />
      <Section>
        <FacultyProfile member={member} />
      </Section>
    </>
  )
}
