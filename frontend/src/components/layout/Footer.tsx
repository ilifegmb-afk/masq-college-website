import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi'
import { AppLink, Container, SocialLinks } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { formatAddress, toTelHref } from '@/lib'
import type { FooterColumn } from '@/types/footer'

/**
 * One row: the link columns (a few sections with their pages, then Quick Links), and the contact column with the
 * phone, email, address and social links. Below: the copyright line, the legal links and the developer credit.
 */
export function Footer() {
  const { institute, footer } = useSite()
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-line bg-[#f4f3f3]">
      <Container className="grid grid-cols-2 gap-x-8 gap-y-10 py-14 sm:grid-cols-4 lg:grid-cols-12 lg:py-16">
        {footer.columns.map((column) => (
          <FooterLinks key={column.id} column={column} />
        ))}

        <div className="col-span-2 sm:col-span-4 lg:col-span-4">
          <ColumnTitle>{footer.contactTitle}</ColumnTitle>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-3">
              <FiPhone aria-hidden className="mt-1 shrink-0 text-primary" />
              <a href={toTelHref(institute.contact.phone)} className="transition-colors hover:text-primary">
                {institute.contact.phone}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <FiMail aria-hidden className="mt-1 shrink-0 text-primary" />
              <a href={`mailto:${institute.contact.email}`} className="transition-colors hover:text-primary">
                {institute.contact.email}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <FiMapPin aria-hidden className="mt-1 shrink-0 text-primary" />
              <address className="not-italic">{formatAddress(institute.address)}</address>
            </li>
          </ul>
          <SocialLinks links={institute.socials} variant="outline" className="mt-6" />
        </div>
      </Container>

      <div className="border-t border-line">
        <Container className="flex flex-col items-center justify-between gap-3 py-5 text-sm lg:flex-row">
          <p>
            &copy; {year} {institute.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {footer.bottomLinks.map((link) => (
              <li key={`${link.label}-${link.href}`}>
                <AppLink href={link.href} newTab={link.newTab} className="transition-colors hover:text-primary">
                  {link.label}
                </AppLink>
              </li>
            ))}
          </ul>
          {/* Developer credit: part of the template, the same on every college's site. */}
          <p>
            Crafted by{' '}
            <a
              href="https://ilifetech.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary transition-colors hover:text-secondary"
            >
              ILIFE Technologies
            </a>
          </p>
        </Container>
      </div>
    </footer>
  )
}

/** A column title: small capitals with a short brand-gradient rule under it. */
function ColumnTitle({ children }: { children: string }) {
  return (
    <>
      <h3 className="text-sm font-semibold uppercase tracking-wider text-heading">{children}</h3>
      <span aria-hidden className="mt-2.5 block h-0.5 w-8 rounded-full bg-linear-to-r from-primary to-secondary" />
    </>
  )
}

function FooterLinks({ column }: { column: FooterColumn }) {
  return (
    <div className="min-w-0 lg:col-span-2">
      <ColumnTitle>{column.title}</ColumnTitle>
      <ul className="mt-4 space-y-2.5 text-sm">
        {column.links.map((link) => {
          const newTab = link.newTab || link.href.startsWith('http')
          return (
            <li key={`${link.label}-${link.href}`}>
              <AppLink
                href={link.href}
                target={newTab ? '_blank' : undefined}
                rel={newTab ? 'noopener noreferrer' : undefined}
                className="inline-block transition duration-200 hover:translate-x-1 hover:text-primary"
              >
                {link.label}
              </AppLink>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
