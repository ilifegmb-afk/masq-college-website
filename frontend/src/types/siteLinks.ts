import type { LinkItem } from './common'
import type { FooterColumn } from './footer'
import type { LoginOption, NavItem, QuickLink } from './navigation'

/** Every link list of the site (GET /api/site-links). Only switched-on links are sent. */
export interface SiteLinks {
  /** The main menu. A dropdown with `source: 'departments'` comes without children: the site fills them in. */
  navbar: NavItem[]
  topBar: LinkItem[]
  quickLinks: QuickLink[]
  /** The highlighted header button; null hides it. */
  headerButton: LinkItem | null
  login: LoginOption[]
  academicsPanel: LinkItem[]
  footer: FooterColumn[]
  footerBottom: LinkItem[]
}
