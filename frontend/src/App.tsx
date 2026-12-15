import { Suspense, lazy, useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { MainLayout } from '@/components/layout'
import { FullPageMessage } from '@/components/ui'
import { SiteProvider } from '@/context/SiteProvider'
import { useSiteContent, useSplashGone } from '@/hooks'
import { easeSmooth, hideSplash, showBrand } from '@/lib'
import { HomePage } from '@/pages/HomePage'
import { pageLoaders, prefetchPages } from '@/pages/pageLoaders'

// Every page but Home comes in a file of its own, downloaded when first needed (see pages/pageLoaders.ts).
const AboutPage = lazy(pageLoaders.about)
const AcademicCalendarPage = lazy(pageLoaders.academicCalendar)
const AdmissionPage = lazy(pageLoaders.admission)
const AdmissionsPage = lazy(pageLoaders.admissions)
const AlumniPage = lazy(pageLoaders.alumni)
const AlumniChapterPage = lazy(pageLoaders.alumniChapter)
const AnnouncementsPage = lazy(pageLoaders.announcements)
const ContactPage = lazy(pageLoaders.contact)
const DepartmentPage = lazy(pageLoaders.department)
const EventPage = lazy(pageLoaders.event)
const EventsPage = lazy(pageLoaders.events)
const ExaminationPage = lazy(pageLoaders.examination)
const FacultyProfilePage = lazy(pageLoaders.facultyProfile)
const IqacPage = lazy(pageLoaders.iqac)
const LibraryPage = lazy(pageLoaders.library)
const NotFoundPage = lazy(pageLoaders.notFound)
const PlacementPage = lazy(pageLoaders.placement)
const ProgrammesPage = lazy(pageLoaders.programmes)
const ResearchPage = lazy(pageLoaders.research)
const StudentCornerPage = lazy(pageLoaders.studentCorner)
const VideosPage = lazy(pageLoaders.videos)

function App() {
  const { site, error } = useSiteContent()
  const splashGone = useSplashGone()

  // The loading screen in index.html covers the page until the content (or an error) arrives. The institute's logo
  // and favicon come from the backend, so they are put in place (and remembered for the next visit) first. On a
  // repeat visit the content remembered from last time is shown at once, while a fresh copy loads behind it.
  useEffect(() => {
    if (site) showBrand(site.institute.logoUrl, site.institute.faviconUrl ?? site.institute.logoUrl)
    if (site || error) hideSplash()
  }, [site, error])

  // Once the first page is showing, the other pages' code is fetched in idle moments, so links open at once.
  useEffect(() => {
    if (splashGone) return prefetchPages()
  }, [splashGone])

  // Only when there is nothing to show: if a remembered copy is on screen, a failed refresh leaves it there.
  if (error && !site) {
    return <FullPageMessage title="Something went wrong" description="We could not load the site. Please try again." />
  }

  if (!site) {
    return null
  }

  return (
    <SiteProvider site={site}>
      {/* Settings for every Motion animation: one easing curve and length unless a component says otherwise, and
          no movement (fades only) for visitors who have asked their system for reduced motion. */}
      <MotionConfig reducedMotion="user" transition={{ duration: 0.4, ease: easeSmooth }}>
        <BrowserRouter>
          {/* For the pages outside MainLayout; MainLayout has its own, so the header stays while a page loads. */}
          <Suspense fallback={null}>
            <Routes>
              {/* The Alumni (and alumni chapter) and Admission pages have their own header instead of the college one, so
                  they sit outside MainLayout. /admission is the single page "Apply Online" opens; /admissions/... are
                  the detailed pages. */}
              <Route path="alumni" element={<AlumniPage />} />
              <Route path="alumni/chapters/:id" element={<AlumniChapterPage />} />
              <Route path="admission" element={<AdmissionPage />} />
              <Route element={<MainLayout />}>
                <Route index element={<HomePage />} />
                <Route path="about/:section?" element={<AboutPage />} />
                <Route path="academics/calendar" element={<AcademicCalendarPage />} />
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
                {/* The Announcements page's second tab. */}
                <Route path="noticeboard" element={<AnnouncementsPage tab="noticeboard" />} />
                <Route path="events/:id" element={<EventPage />} />
                <Route path="videos/:id?" element={<VideosPage />} />
                <Route path="faculty/:id" element={<FacultyProfilePage />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </MotionConfig>
    </SiteProvider>
  )
}

export default App
