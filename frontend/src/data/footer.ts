import type { FooterContent } from '@/types/footer'

// The footer's link columns and its bottom links are managed in the admin under Site Links (Footer Columns, Footer
// Bottom) and come from the backend (services/siteLinkService.ts); they are empty until it answers.
export const footer: FooterContent = {
  columns: [],
  contactTitle: 'Get Contact',
  bottomLinks: [],
}
