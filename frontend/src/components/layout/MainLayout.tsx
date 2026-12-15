import { Suspense, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useSite } from '@/context/site-context'
import { useHeaderLayout } from '@/hooks/useHeaderLayout'
import { isSplashGone } from '@/lib'
import { AdmissionBadge } from './AdmissionBadge'
import { AnnouncementPopup } from './AnnouncementPopup'
import { BackToTop } from './BackToTop'
import { Footer } from './Footer'
import { Header } from './Header'
import { LiveBadge } from './LiveBadge'
import { ScrollManager } from './ScrollManager'
import { TopBar } from './TopBar'
import type { ScrollState } from './ScrollManager'

/**
 * Page chrome shared by every route; the current page renders in place of the Outlet.
 * It stays mounted while visitors move between pages. The announcement popup shows on the home page only, once per
 * visit (see AnnouncementPopup), also when coming back from the pages outside this layout (Alumni, Admission).
 */
export function MainLayout() {
  const { announcement, navigation } = useSite()
  const { pathname, state } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const headerLayout = useHeaderLayout()
  // Links that only switch a tab inside a page (see SideNavLayout) ask to keep the scroll position.
  const switchingTab = (state as ScrollState | null)?.keepScroll === true

  // Each new page fades in (the browser's own animate(), no library needed). Switching tabs inside a page is
  // animated by the page itself. Not the first page: it is drawn under the loading screen, which fades out itself.
  // Fading it in too would be unseen, and Chrome does not count a photo first drawn at opacity 0 as the page's main
  // picture (LCP), so the hero photo would not count and PageSpeed would wait for a later one.
  useEffect(() => {
    if (!switchingTab && isSplashGone()) {
      mainRef.current?.animate({ opacity: [0, 1] }, { duration: 250, easing: 'ease-out' })
    }
  }, [pathname, switchingTab])

  return (
    <>
      <ScrollManager />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-primary focus:shadow-lg"
      >
        Skip to content
      </a>
      {/* Email, phone and shortcut links above the header, in the "topbar" design only. */}
      {headerLayout === 'topbar' && <TopBar />}
      <Header layout={headerLayout} />
      <main id="main" ref={mainRef}>
        {/* A page opened for the first time may still be downloading its code (see pages/pageLoaders.ts); the header
            and footer stay in place meanwhile. */}
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <BackToTop />
      {navigation.admissionBadge && <AdmissionBadge content={navigation.admissionBadge} />}
      {navigation.liveBadge && <LiveBadge content={navigation.liveBadge} />}
      {/* Only on the home page (with or without ?header= or a #section), once per visit. */}
      {announcement.enabled && pathname === '/' && <AnnouncementPopup announcement={announcement} />}
    </>
  )
}
