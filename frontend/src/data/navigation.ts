import type { Navigation } from '@/types/navigation'

// The link lists come from the admin's Site Links (services/siteLinkService.ts), and the Academics menu's departments
// and programmes from its Departments and Programs (services/siteService.ts); they stay empty until loaded.

export const navigation: Navigation = {
  main: [],
  login: { label: 'Login', options: [] },
  quickLinks: { label: 'Quick Links', links: [] },
  // The owl mascot with its sign in the bottom-left corner. Remove it once admissions close.
  admissionBadge: { title: 'Admissions Open', subtitle: '2026-27', label: 'Apply Now', href: '/admissions' },
  // The "Live now" pill above the owl. Remove it when nothing is live. It links straight to the live stream's own page
  // (/videos/<video id>), where the stream starts playing, not to the list of live videos.
  liveBadge: { label: 'Live Now', title: 'Graduation Day 2026', subtitle: 'Main Auditorium · Day 2', cta: 'Watch', href: '/videos/graduation-day-2026-live' },
  academicsPanel: {
    title: 'Academics',
    departmentsLabel: 'Departments',
    // Departments by stream (Arts, Science, Languages). The panel has a search box that narrows them by name.
    departmentGroups: [],
    programmesLabel: 'Programmes',
    // Programmes by degree (UG, PG, Research), one tab each.
    programmeGroups: [],
    allProgrammes: { label: 'View all programmes', href: '/academics/programmes' },
    links: [],
  },
  // Shown one at a time, in this order. Logo files from Wikipedia.
  headerLogos: [
    { label: 'NIRF', href: '/iqac/nirf', imageUrl: '/images/accreditation/nirf.png' },
    { label: 'NAAC', href: '/iqac/naac', imageUrl: '/images/accreditation/naac.png' },
  ],
  topBarLinks: [],
}
