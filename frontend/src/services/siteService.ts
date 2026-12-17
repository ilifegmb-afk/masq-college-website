import { mockSiteContent } from '@/data'
import { degrees, streams } from '@/data/academics'
import type { CourseDetail, DepartmentWithCourses } from '@/types/academics'
import type { AcademicsPanelContent, NavItem, PanelDepartment } from '@/types/navigation'
import type { SiteContent } from '@/types/site'
import type { SiteLinks } from '@/types/siteLinks'
import { getDepartments } from './academicsService'
import { getHome } from './homeService'
import { getInstitute } from './instituteService'
import { getSiteLinks } from './siteLinkService'

/** A dropdown the admin marked "list the departments automatically" gets the departments as its children. */
const fillNavItem = (item: NavItem, departmentLinks: NavItem[]): NavItem => {
  if (item.source === 'departments') return { ...item, children: departmentLinks }
  return item.children ? { ...item, children: item.children.map((child) => fillNavItem(child, departmentLinks)) } : item
}

/** The levels a department teaches, in degree order, e.g. "UG · PG · Research". */
const levelsOf = (courses: CourseDetail[]) =>
  degrees
    .filter((degree) => courses.some((course) => course.degree.id === degree.id))
    .map((degree) => degree.code)
    .join(' · ')

/** The Academics menu's departments (by stream) and programmes (by degree), from the admin's departments. */
const academicsPanelOf = (
  departments: DepartmentWithCourses[],
  panel: AcademicsPanelContent,
): AcademicsPanelContent => {
  const toPanelDepartment = ({ department, courses }: DepartmentWithCourses): PanelDepartment => ({
    id: department.id,
    label: department.name,
    href: `/academics/departments/${department.slug}`,
    iconUrl: department.iconUrl,
    meta: levelsOf(courses) || undefined,
  })

  const departmentGroups = [
    ...streams.map((stream) => ({
      id: stream.id,
      label: stream.name,
      items: departments.filter((item) => item.department.stream === stream.id).map(toPanelDepartment),
    })),
    // Departments the admin has not given a category (Arts, Science, Language) yet.
    { id: 'other', label: 'Other', items: departments.filter((item) => !item.department.stream).map(toPanelDepartment) },
  ].filter((group) => group.items.length > 0)

  // Each programme's card opens its degree's page at its department's block. Programmes have no photo in the admin,
  // so the card shows their department's.
  const programmeGroups = degrees.map((degree) => ({
    id: degree.id,
    label: degree.code,
    items: departments
      .flatMap(({ department, courses }) =>
        courses
          .filter((course) => course.degree.id === degree.id)
          .map((course) => ({
            id: course.id,
            code: course.programme.code,
            name: course.name,
            href: `/academics/programmes/${degree.id}#programmes-${department.slug}`,
            imageUrl: department.imageUrl,
          })),
      )
      .sort((a, b) => a.name.localeCompare(b.name)),
  }))

  return { ...panel, departmentGroups, programmeGroups }
}

/** Puts the admin's link lists (Site Links) and departments into the navigation, and the link lists into the footer. */
const withSiteLinks = (
  links: SiteLinks,
  departments: DepartmentWithCourses[],
): Pick<SiteContent, 'navigation' | 'footer'> => {
  const { navigation, footer } = mockSiteContent
  const departmentLinks: NavItem[] = departments.map(({ department }) => ({
    id: `department-${department.slug}`,
    label: department.name,
    href: `/academics/departments/${department.slug}`,
  }))

  return {
    navigation: {
      ...navigation,
      main: links.navbar.map((item) => fillNavItem(item, departmentLinks)),
      topBarLinks: links.topBar,
      quickLinks: { ...navigation.quickLinks, links: links.quickLinks },
      login: { ...navigation.login, options: links.login },
      headerAction: links.headerButton ?? undefined,
      academicsPanel: { ...academicsPanelOf(departments, navigation.academicsPanel), links: links.academicsPanel },
    },
    footer: { ...footer, columns: links.footer, bottomLinks: links.footerBottom },
  }
}

// The departments for the menus. A failed request is tried once more; after that the menus show without departments
// rather than the whole site failing.
async function getMenuDepartments(): Promise<DepartmentWithCourses[]> {
  try {
    return await getDepartments()
  } catch {
    try {
      return await getDepartments()
    } catch (error) {
      console.error('Could not load the departments', error)
      return []
    }
  }
}

// Everything the layout needs on every page.
// The institute, the home hero, the link lists and the departments come from the backend; the rest is still mock data.
export async function getSiteContent(): Promise<SiteContent> {
  try {
    const [institute, home, links, departments] = await Promise.all([
      getInstitute(),
      getHome(),
      getSiteLinks(),
      getMenuDepartments(),
    ])
    return { ...mockSiteContent, ...withSiteLinks(links, departments), institute, home }
  } catch (error) {
    // Shows the real cause in the browser console (backend down, 404, network error...).
    console.error('Could not load the site', error)
    throw error
  }
}
