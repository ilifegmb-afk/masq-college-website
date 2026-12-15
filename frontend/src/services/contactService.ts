import { contactContent } from '@/data/contact'
import type { ContactContent, Enquiry } from '@/types/contact'
import { api } from './api'

// The Contact Us offices, hours, form subjects and map.
// Backend later: GET /api/contact
export async function getContact(): Promise<ContactContent> {
  return contactContent
}

/**
 * A "ticket" for the contact form, asked for when the form appears and sent back with the message. The backend uses
 * it to tell a person (who needs some seconds to fill in the form) from a bot (which sends at once).
 */
export async function getFormToken(): Promise<string> {
  const { data } = await api.get<{ token: string }>('/enquiries/token')
  return data.token
}

/**
 * Sends the contact form: POST /api/enquiries. The email is left out when the visitor gave none. `homepage` is the
 * form's hidden trap box, which people leave empty. Fails with an ApiError, code "rate" after too many messages.
 */
export async function sendEnquiry(enquiry: Enquiry, check: { token: string; homepage: string }): Promise<void> {
  const { email, ...rest } = enquiry
  await api.post('/enquiries', { ...rest, ...(email ? { email } : {}), ...check })
}
