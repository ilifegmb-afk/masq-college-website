import type { LinkItem } from '@/types/common'
import type { FooterColumn, FooterContent } from '@/types/footer'
import type { NavItem } from '@/types/navigation'
import { navigation } from './navigation'

// The footer's link columns come from the main menu, so they stay in step with it: a few sections with all their
// pages, then "Quick Links" to the first page of the other sections. Sub-groups (e.g. Academics > Programs) are
// flattened into their section; long searchable lists (the departments) are left out.
const linksOf = (items: NavItem[]): LinkItem[] =>
  items.flatMap((item) => {
    if (item.href) return [{ label: item.label, href: item.href, newTab: item.newTab }]
    if (item.children && !item.searchable) return linksOf(item.children)
    return []
  })

const section = (id: string) => navigation.main.find((item) => item.id === id)

/** Sections shown in full, each as its own column. */
const FULL_SECTIONS = ['about', 'academics', 'admissions']
/** Sections that get a single link (to their first page) in Quick Links. */
const QUICK_SECTIONS = ['examination', 'research', 'library', 'student-corner', 'placement', 'iqac', 'alumni']

const fullColumns: FooterColumn[] = FULL_SECTIONS.flatMap((id) => {
  const item = section(id)
  return item ? [{ id: item.id, title: item.label, links: linksOf(item.children ?? []) }] : []
})

const quickLinks: LinkItem[] = QUICK_SECTIONS.flatMap((id) => {
  const item = section(id)
  const first = item && linksOf(item.children ?? [])[0]
  return item && first ? [{ label: item.label, href: first.href }] : []
})

export const footer: FooterContent = {
  columns: [
    ...fullColumns,
    {
      id: 'quick',
      title: 'Quick Links',
      links: [...quickLinks, { label: 'Contact Us', href: '/contact' }, { label: 'FAQ', href: '/faq' }],
    },
  ],
  contactTitle: 'Get Contact',
  bottomLinks: [
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Admissions', href: '/admissions' },
  ],
}
