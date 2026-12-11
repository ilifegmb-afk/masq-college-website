import type { LinkItem } from '@/types/common'

// Online application form, which the Admission page's Apply Now buttons open.
// Placeholder address (".example" is a reserved, non-working domain).
export const applicationUrl = 'https://apply.masqcollege.example'

// Every "Apply Online" link on the site (menu, footer, Admission Guidance, announcement popup) opens the Admission
// page (/admission) in a new tab.
export const applyOnline: LinkItem = { label: 'Apply Online', href: '/admission', newTab: true }
