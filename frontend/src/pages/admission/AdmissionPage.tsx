import { StandaloneLayout } from '@/components/layout'
import { FullPageMessage } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { useAdmissionLanding, useDocumentTitle } from '@/hooks'
import { AdmissionHero } from './AdmissionHero'
import { ApplyBand } from './ApplyBand'
import { ApplyButton } from './ApplyButton'
import { ApplySteps } from './ApplySteps'
import { CampusFacilities } from './CampusFacilities'
import { CampusLife } from './CampusLife'
import { ProgrammesOffered } from './ProgrammesOffered'

/**
 * /admission - the single Admission page that every "Apply Online" link opens in a new tab. It is not inside
 * MainLayout: its header is just the college name and the highlighted Apply Now button (see StandaloneLayout), and it
 * keeps the college footer. One long page: welcome with campus photos, campus life, facilities, programmes, how to
 * apply, and a closing call to apply. Every Apply Now button opens the online application form in a new tab.
 * The detailed admission pages (/admissions/...) stay as they are.
 */
export function AdmissionPage() {
  const { home, institute } = useSite()
  const { data: landing, error } = useAdmissionLanding()

  useDocumentTitle(landing ? `Admissions ${landing.session} | ${institute.name}` : undefined)

  if (error) {
    return <FullPageMessage title="Something went wrong" description="We could not load the admission page. Please try again." />
  }

  if (!landing) return null

  return (
    <StandaloneLayout action={<ApplyButton href={landing.applyUrl} size="sm" pulse />}>
      <AdmissionHero landing={landing} stats={home.stats.items} />
      <CampusLife rows={landing.campusPhotos} description={landing.intros.campus} />
      <CampusFacilities facilities={landing.facilities} description={landing.intros.facilities} />
      <ProgrammesOffered courses={landing.courses} description={landing.intros.programmes} />
      <ApplySteps steps={landing.steps} dates={landing.dates} applyUrl={landing.applyUrl} description={landing.intros.steps} />
      <ApplyBand session={landing.session} closing={landing.closing} applyUrl={landing.applyUrl} />
    </StandaloneLayout>
  )
}
