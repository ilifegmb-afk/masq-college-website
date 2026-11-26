import type { SiteContent } from '@/types/site'
import { degrees, departmentCategories } from './academics'
import { announcement } from './announcement'
import { footer } from './footer'
import { navigation } from './navigation'

/** Mock of the site content that is not on the backend yet. The institute and home come from the services. */
export const mockSiteContent: Omit<SiteContent, 'institute' | 'home'> = { navigation, footer, degrees, departmentCategories, announcement }
