import type { SiteLinks } from '@/types/siteLinks'
import { api } from './api'

// GET /api/site-links: every link list, as arranged in the admin under Site Links.
// Every page needs them, so a failed request is retried once.
export async function getSiteLinks(): Promise<SiteLinks> {
  try {
    const { data } = await api.get<SiteLinks>('/site-links')
    return data
  } catch {
    const { data } = await api.get<SiteLinks>('/site-links')
    return data
  }
}
