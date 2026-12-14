/*
 * Every page except Home is downloaded in a file of its own the first time it is needed, so a visitor's first load
 * only carries the code for the home page (App.tsx turns these into components with React's `lazy`). Once the page is
 * showing, prefetchPages() fetches the rest quietly, so following a link does not have to wait for its code.
 */

export const pageLoaders = {
  about: () => import('./AboutPage').then((m) => ({ default: m.AboutPage })),
  academicCalendar: () => import('./AcademicCalendarPage').then((m) => ({ default: m.AcademicCalendarPage })),
  admission: () => import('./admission').then((m) => ({ default: m.AdmissionPage })),
  admissions: () => import('./AdmissionsPage').then((m) => ({ default: m.AdmissionsPage })),
  alumni: () => import('./alumni').then((m) => ({ default: m.AlumniPage })),
  alumniChapter: () => import('./alumni').then((m) => ({ default: m.ChapterPage })),
  announcements: () => import('./AnnouncementsPage').then((m) => ({ default: m.AnnouncementsPage })),
  contact: () => import('./ContactPage').then((m) => ({ default: m.ContactPage })),
  department: () => import('./DepartmentPage').then((m) => ({ default: m.DepartmentPage })),
  event: () => import('./EventPage').then((m) => ({ default: m.EventPage })),
  events: () => import('./EventsPage').then((m) => ({ default: m.EventsPage })),
  examination: () => import('./ExaminationPage').then((m) => ({ default: m.ExaminationPage })),
  facultyProfile: () => import('./FacultyProfilePage').then((m) => ({ default: m.FacultyProfilePage })),
  iqac: () => import('./IqacPage').then((m) => ({ default: m.IqacPage })),
  library: () => import('./LibraryPage').then((m) => ({ default: m.LibraryPage })),
  notFound: () => import('./NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
  placement: () => import('./PlacementPage').then((m) => ({ default: m.PlacementPage })),
  programmes: () => import('./ProgrammesPage').then((m) => ({ default: m.ProgrammesPage })),
  research: () => import('./ResearchPage').then((m) => ({ default: m.ResearchPage })),
  studentCorner: () => import('./StudentCornerPage').then((m) => ({ default: m.StudentCornerPage })),
  videos: () => import('./VideosPage').then((m) => ({ default: m.VideosPage })),
}

/** The home page's sections below the first screen, which HomePage builds only as the visitor scrolls near them. */
export const loadHomeBelowTheFold = () => import('@/features/home/belowTheFold')

/**
 * Downloads the code of every page (the rest of the home page first), one at a time and only while the browser has
 * nothing else to do, so it never holds up what the visitor is looking at. Returns a function that stops it.
 */
export function prefetchPages(): () => void {
  const loaders = [loadHomeBelowTheFold, ...Object.values(pageLoaders)]
  // Older Safari has no requestIdleCallback: a short timeout stands in for it.
  const hasIdle = typeof window.requestIdleCallback === 'function'
  const whenIdle = (callback: () => void) =>
    hasIdle ? window.requestIdleCallback(callback, { timeout: 3000 }) : window.setTimeout(callback, 300)
  const cancelIdle = (handle: number) => (hasIdle ? window.cancelIdleCallback(handle) : window.clearTimeout(handle))

  let next = 0
  let stopped = false
  let handle = 0

  const loadNext = () => {
    const load = loaders[next++]
    if (stopped || !load) return
    // A failed download is simply tried again when the visitor opens that page.
    load()
      .catch(() => {})
      .finally(() => {
        if (!stopped) handle = whenIdle(loadNext)
      })
  }

  handle = whenIdle(loadNext)
  return () => {
    stopped = true
    cancelIdle(handle)
  }
}
