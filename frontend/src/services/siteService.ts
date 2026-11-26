import { mockSiteContent } from '@/data'
import type { SiteContent } from '@/types/site'
import { getHome } from './homeService'
import { getInstitute } from './instituteService'

// Everything the layout needs on every page.
// The institute and the home hero come from the backend; the rest is still mock data.
export async function getSiteContent(): Promise<SiteContent> {
  try {
    const [institute, home] = await Promise.all([getInstitute(), getHome()])
    return { ...mockSiteContent, institute, home }
  } catch (error) {
    // Shows the real cause in the browser console (backend down, 404, network error...).
    console.error('Could not load the site', error)
    throw error
  }
}
