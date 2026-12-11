import { useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { MainLayout } from '@/components/layout'
import { FullPageMessage } from '@/components/ui'
import { SiteProvider } from '@/context/SiteProvider'
import { useSiteContent } from '@/hooks'
import { easeSmooth, hideSplash, showBrand } from '@/lib'
import { AboutPage } from '@/pages/AboutPage'
import { AdmissionPage } from '@/pages/admission'
import { AdmissionsPage } from '@/pages/AdmissionsPage'
import { AlumniPage } from '@/pages/alumni'
import { AnnouncementsPage } from '@/pages/AnnouncementsPage'
import { ContactPage } from '@/pages/ContactPage'
import { DepartmentPage } from '@/pages/DepartmentPage'
import { ExaminationPage } from '@/pages/ExaminationPage'
import { FacultyProfilePage } from '@/pages/FacultyProfilePage'
import { EventPage } from '@/pages/EventPage'
import { EventsPage } from '@/pages/EventsPage'
import { HomePage } from '@/pages/HomePage'
import { IqacPage } from '@/pages/IqacPage'
import { LibraryPage } from '@/pages/LibraryPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PlacementPage } from '@/pages/PlacementPage'
import { ProgrammesPage } from '@/pages/ProgrammesPage'
import { ResearchPage } from '@/pages/ResearchPage'
import { StudentCornerPage } from '@/pages/StudentCornerPage'
import { VideosPage } from '@/pages/VideosPage'

function App() {
  const { site, error } = useSiteContent()

  // The loading screen in index.html covers the page until the content (or an error) arrives. The institute's logo
  // and favicon come from the backend, so they are put in place (and remembered for the next visit) first.
  useEffect(() => {
    if (site) showBrand(site.institute.logoUrl, site.institute.faviconUrl ?? site.institute.logoUrl)
    if (site || error) hideSplash()
  }, [site, error])

  if (error) {
    return <FullPageMessage title="Something went wrong" description="We could not load the site. Please try again." />
  }

  if (!site) {
    return null
  }

  return (
    <SiteProvider site={site}>
      {/* Settings for every Motion animation: one easing curve and length unless a component says otherwise, and
          no movement (fades only) for visitors who have asked their system for reduced motion. */}
      <MotionConfig reducedMotion="user" transition={{ duration: 0.5, ease: easeSmooth }}>
        <BrowserRouter>
          <Routes>
            {/* The Alumni and Admission pages have their own header instead of the college one, so they sit outside
                MainLayout. /admission is the single page "Apply Online" opens; /admissions/... are the detailed pages. */}
            <Route path="alumni" element={<AlumniPage />} />
            <Route path="admission" element={<AdmissionPage />} />
            <Route element={<MainLayout />}>
              <Route index element={<HomePage />} />
              <Route path="about/:section?" element={<AboutPage />} />
              <Route path="academics/departments/:slug/:section?" element={<DepartmentPage />} />
              <Route path="academics/programmes/:degree?" element={<ProgrammesPage />} />
              <Route path="admissions/:section?" element={<AdmissionsPage />} />
              <Route path="examination/:section?" element={<ExaminationPage />} />
              <Route path="research/:section?" element={<ResearchPage />} />
              <Route path="library/:section?" element={<LibraryPage />} />
              <Route path="student-corner/:section?" element={<StudentCornerPage />} />
              <Route path="placement/:section?" element={<PlacementPage />} />
              <Route path="iqac/:section?" element={<IqacPage />} />
              <Route path="events" element={<EventsPage />} />
              <Route path="announcements/:id?" element={<AnnouncementsPage />} />
              <Route path="events/:id" element={<EventPage />} />
              <Route path="videos/:id?" element={<VideosPage />} />
              <Route path="faculty/:id" element={<FacultyProfilePage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </MotionConfig>
    </SiteProvider>
  )
}

export default App
