import type { Navigation, NavItem, PanelDepartment } from '@/types/navigation'
import { courses, degrees, departments, programmes, streams } from './academics'

// The link lists come from the admin's Site Links (services/siteLinkService.ts); they stay empty until loaded.

/** Department links: a dropdown with `source: 'departments'` gets these as its children. */
export const departmentLinks: NavItem[] = departments.map((department) => ({
  id: `department-${department.slug}`,
  label: department.name,
  href: `/academics/departments/${department.slug}`,
}))

// The Academics menu panel. The backend will send these lists already grouped.

/** The levels a department teaches, in degree order, e.g. "UG · PG · Research" */
const levelsOf = (departmentId: string) =>
  degrees
    .filter((degree) =>
      courses.some(
        (course) =>
          course.departmentId === departmentId &&
          programmes.find((programme) => programme.id === course.programmeId)?.degreeId === degree.id,
      ),
    )
    .map((degree) => degree.code)
    .join(' · ')

const toPanelDepartment = (department: (typeof departments)[number]): PanelDepartment => ({
  id: department.id,
  label: department.name,
  href: `/academics/departments/${department.slug}`,
  iconUrl: department.iconUrl,
  meta: levelsOf(department.id) || undefined,
})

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
    departmentGroups: streams.map((stream) => ({
      id: stream.id,
      label: stream.name,
      items: departments.filter((department) => department.stream === stream.id).map(toPanelDepartment),
    })),
    programmesLabel: 'Programmes',
    programmeGroups: degrees.map((degree) => ({
      id: degree.id,
      label: degree.code,
      items: programmes
        .filter((programme) => programme.degreeId === degree.id)
        .map((programme) => ({
          id: programme.id,
          code: programme.code,
          name: programme.name,
          href: `/academics/programmes/${degree.id}`,
          imageUrl: programme.imageUrl,
        })),
    })),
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
