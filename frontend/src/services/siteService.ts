import { mockSiteContent } from '@/data'
import { departmentLinks } from '@/data/navigation'
import type { NavItem } from '@/types/navigation'
import type { SiteContent } from '@/types/site'
import type { SiteLinks } from '@/types/siteLinks'
import { getHome } from './homeService'
import { getInstitute } from './instituteService'
import { getSiteLinks } from './siteLinkService'

/** A dropdown the admin marked "list the departments automatically" gets the departments as its children. */
const fillNavItem = (item: NavItem): NavItem => {
  if (item.source === 'departments') return { ...item, children: departmentLinks }
  return item.children ? { ...item, children: item.children.map(fillNavItem) } : item
}

/** Puts the admin's link lists (Site Links) into the navigation and footer. */
const withSiteLinks = (links: SiteLinks): Pick<SiteContent, 'navigation' | 'footer'> => {
  const { navigation, footer } = mockSiteContent

  return {
    navigation: {
      ...navigation,
      main: links.navbar.map(fillNavItem),
      topBarLinks: links.topBar,
      quickLinks: { ...navigation.quickLinks, links: links.quickLinks },
      login: { ...navigation.login, options: links.login },
      headerAction: links.headerButton ?? undefined,
      academicsPanel: { ...navigation.academicsPanel, links: links.academicsPanel },
    },
    footer: { ...footer, columns: links.footer, bottomLinks: links.footerBottom },
  }
}

// Everything the layout needs on every page.
// The institute, the home hero and the link lists come from the backend; the rest is still mock data.
export async function getSiteContent(): Promise<SiteContent> {
  try {
    const [institute, home, links] = await Promise.all([getInstitute(), getHome(), getSiteLinks()])
    return { ...mockSiteContent, ...withSiteLinks(links), institute, home }
  } catch (error) {
    // Shows the real cause in the browser console (backend down, 404, network error...).
    console.error('Could not load the site', error)
    throw error
  }
}
