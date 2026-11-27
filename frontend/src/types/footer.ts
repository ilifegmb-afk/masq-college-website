import type { LinkItem } from './common'

/** One section of links in the footer, e.g. "Admissions" with its pages. */
export interface FooterColumn {
  id: string
  title: string
  links: LinkItem[]
}

export interface FooterContent {
  /** The link sections, shown as columns in one row (before the contact column). */
  columns: FooterColumn[]
  contactTitle: string
  bottomLinks: LinkItem[]
}
