import { FullPageMessage, PageHeader, Section } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { ContactForm, ContactInfoPanel, ContactMap } from '@/features/contact'
import { useContact, useDocumentTitle } from '@/hooks'

/**
 * /contact - no side menu. On the left a panel with the college's name, the phone numbers, email and address, an
 * accordion of offices and office hours, and an "Open now" status at the bottom; on the right the contact form with a security check before Send,
 * as tall as the panel (both fill the row); below, a Google map
 * with directions. The name, address, phone and email are the institute's (GET /api/institute); the offices, hours,
 * form subjects and map text come from getContact.
 */
export function ContactPage() {
  const { institute } = useSite()
  const { data: contact, error, loading } = useContact()
  useDocumentTitle(`Contact Us | ${institute.name}`)

  return (
    <>
      <PageHeader title="Contact Us" trail={[]} current="Contact Us" imageUrl="/images/gallery/g1.jpg" />
      {loading && <FullPageMessage fill="section" title="Loading..." />}
      {error && <FullPageMessage fill="section" title="Something went wrong" description="We could not load this page. Please try again." />}
      {contact && (
        <>
          <Section>
            <div className="grid gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-10">
              <ContactInfoPanel institute={institute} contact={contact} />
              <ContactForm content={contact.form} />
            </div>
          </Section>
          <ContactMap institute={institute} map={contact.map} />
        </>
      )}
    </>
  )
}
