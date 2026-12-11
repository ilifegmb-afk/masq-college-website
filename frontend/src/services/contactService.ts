import { contactContent } from '@/data/contact'
import type { ContactContent, Enquiry } from '@/types/contact'

// The Contact Us offices, hours, form subjects and map.
// Backend later: GET /api/contact
export async function getContact(): Promise<ContactContent> {
  return contactContent
}

// Sends the contact form.
// NOT CONNECTED YET: there is no backend endpoint, so the message is not delivered anywhere. It waits a moment and
// reports success, so the form can be tried out. Backend later: POST /api/enquiries, e.g.
//   await api.post('/enquiries', enquiry)
export async function sendEnquiry(enquiry: Enquiry): Promise<void> {
  void enquiry
  await new Promise((resolve) => setTimeout(resolve, 900))
}
