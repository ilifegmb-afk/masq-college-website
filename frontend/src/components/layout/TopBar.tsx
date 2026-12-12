import { FiMail, FiPhone } from 'react-icons/fi'
import { AppLink } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { toTelHref } from '@/lib'

/**
 * Slim strip above the header on the brand gradient (blue to violet to blue, like the thin strip the other designs
 * have at the top), in white text: the college email and phone number on the left, a few shortcut links (IQAC, NIRF,
 * Alumni, Grievance) on the right.
 * It scrolls away with the page.
 * Shown only with the "topbar" header design.
 */
export function TopBar() {
  const { institute, navigation } = useSite()
  const { email, phone } = institute.contact

  return (
    <div className="bg-linear-to-r from-primary via-secondary to-primary text-xs font-medium text-white">
      {/* The same fixed width as the header below it. */}
      <div className="mx-auto flex h-9 w-full max-w-360 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Phones show just the icons, leaving room for the links. */}
        <div className="flex items-center gap-4 sm:gap-6">
          <a
            href={`mailto:${email}`}
            aria-label={`Email ${email}`}
            className="flex items-center gap-2 transition-colors hover:text-white/75"
          >
            <FiMail aria-hidden className="shrink-0 text-sm text-white/85" />
            <span className="hidden sm:inline">{email}</span>
          </a>
          <a
            href={toTelHref(phone)}
            aria-label={`Call ${phone}`}
            className="flex items-center gap-2 transition-colors hover:text-white/75"
          >
            <FiPhone aria-hidden className="shrink-0 text-sm text-white/85" />
            <span className="hidden sm:inline">{phone}</span>
          </a>
        </div>

        <nav aria-label="Shortcuts">
          <ul className="flex items-center divide-x divide-white/35">
            {navigation.topBarLinks.map((link) => (
              <li key={link.label} className="px-2.5 last:pr-0 sm:px-3">
                <AppLink href={link.href} className="font-medium transition-colors hover:text-white/75">
                  {link.label}
                </AppLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  )
}
