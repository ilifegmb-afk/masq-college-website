import { getContact } from '@/services/contactService'
import { useAsync } from './useAsync'

/** Loads the Contact Us page: offices, office hours, form subjects and map. */
export function useContact() {
  return useAsync(getContact, { cacheKey: 'contact' })
}
