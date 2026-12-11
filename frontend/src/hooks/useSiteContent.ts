import { getSiteContent } from '@/services/siteService'
import type { SiteContent } from '@/types/site'
import { useAsync } from './useAsync'

interface SiteContentState {
  site: SiteContent | null
  error: Error | null
}

/**
 * Loads the institute's site content once on mount. The copy from the visitor's last visit (kept in the browser)
 * shows at once, so a repeat visit does not wait for the backend; the fresh copy replaces it if anything changed.
 */
export function useSiteContent(): SiteContentState {
  const { data, error } = useAsync(getSiteContent, { cacheKey: 'site', persist: true })
  return { site: data, error }
}
