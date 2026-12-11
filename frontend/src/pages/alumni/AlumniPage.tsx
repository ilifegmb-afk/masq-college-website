import { FiUserPlus } from 'react-icons/fi'
import { StandaloneLayout } from '@/components/layout'
import { ButtonLink, FullPageMessage } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { useAlumni, useDocumentTitle } from '@/hooks'
import { AboutNetwork } from './AboutNetwork'
import { AlumniChapters } from './AlumniChapters'
import { AlumniEvents } from './AlumniEvents'
import { AlumniHero } from './AlumniHero'
import { NotableAlumni } from './NotableAlumni'
import { RegisterAlumni } from './RegisterAlumni'

/** The header's links to the page's sections. */
const links = [
  { id: 'about', label: 'About' },
  { id: 'events', label: 'Events' },
  { id: 'chapters', label: 'Chapters' },
  { id: 'notable', label: 'Notable Alumni' },
]

/**
 * /alumni - the Alumni Association's own page. It is not inside MainLayout: it has its own simple header (see
 * StandaloneLayout) in place of the college header, and keeps the college footer. One long page: welcome, about the
 * network, events, chapters, notable alumni and the registration form. The header's links (and the menu's
 * /alumni#section links) jump to each section.
 */
export function AlumniPage() {
  const { home, institute } = useSite()
  const { data: alumni, error } = useAlumni()

  useDocumentTitle(`Alumni | ${institute.name}`)

  if (error) {
    return <FullPageMessage title="Something went wrong" description="We could not load the alumni page. Please try again." />
  }

  if (!alumni) return null

  const { content } = alumni

  return (
    <StandaloneLayout
      title="Alumni Association"
      links={links}
      action={
        <ButtonLink href="#register" size="sm">
          <FiUserPlus aria-hidden />
          Register
        </ButtonLink>
      }
    >
      <AlumniHero hero={content.hero} chapters={alumni.chapters} />
      <AboutNetwork about={content.about} members={alumni.members} membersIntro={content.intros.members} />
      <AlumniEvents events={home.events.items} description={content.intros.events} />
      <AlumniChapters chapters={alumni.chapters} description={content.intros.chapters} />
      <NotableAlumni people={alumni.notable} description={content.intros.notable} />
      <RegisterAlumni content={content.register} chapters={alumni.chapters} />
    </StandaloneLayout>
  )
}
