import { useCallback, useState } from 'react'
import { FaGraduationCap } from 'react-icons/fa6'
import { FiAward, FiMenu } from 'react-icons/fi'
import { AppLink, ButtonLink, ScrollProgress } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { DesktopNav } from './DesktopNav'
import { LoginButton } from './LoginButton'
import { MobileNav } from './MobileNav'
import { QuickLinks } from './QuickLinks'

/**
 * Two rows: the college logo, name block, Quick Links and Admission buttons (scrolls away with the page), then the
 * menu bar with the Login button, which stays at the top of the window while scrolling.
 */
export function Header() {
  const { institute, navigation } = useSite()
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeMobile = useCallback(() => setMobileOpen(false), [])

  // The highlighted header button opens in a new tab only if it leads to another website.
  const actionIsExternal = navigation.headerAction.href.startsWith('http')

  return (
    <>
      {/* Thin brand-coloured strip along the very top of the page. */}
      <div aria-hidden className="h-1 bg-linear-to-r from-primary via-secondary to-primary" />

      {/* z-50 (and no overflow-hidden) so the Quick Links panel can drop down over the menu bar below. */}
      <header className="relative isolate z-50 bg-linear-to-r from-primary/5 via-white to-secondary/5">
        {/* Dotted texture on both sides, fading out behind the name. */}
        <div
          aria-hidden
          className="dot-pattern absolute inset-0 -z-10 [mask-image:linear-gradient(to_right,black,transparent_35%,transparent_65%,black)]"
        />

        {/* Wider than the page container, so the logo and the buttons sit closer to the screen edges. The name is
            centred between the logo and the buttons, which places it a little left of the middle of the page. */}
        <div className="mx-auto grid w-full max-w-[96rem] grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6 sm:py-4">
          <AppLink
            href="/"
            aria-label={`${institute.name} home page`}
            className="relative block justify-self-start transition-transform hover:scale-105"
          >
            <img src={institute.logoUrl} alt="" className="h-12 w-12 object-contain drop-shadow-md sm:h-18 sm:w-18" />
            {/* A band of light sweeps across the logo every few seconds. The logo itself is the mask, so the light
                only falls on the logo, never on its transparent corners. Off for visitors who prefer less motion. */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 overflow-hidden mask-contain mask-center mask-no-repeat motion-reduce:hidden"
              style={{ maskImage: `url(${institute.logoUrl})` }}
            >
              <span className="absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 animate-logo-shine bg-linear-to-r from-transparent via-white/70 to-transparent" />
            </span>
          </AppLink>

          {/* e.g. MASQ COLLEGE / (Autonomous) Your City-000000 / Accredited with ... | Affiliated to ... */}
          <div className="min-w-0 text-center">
            <p className="text-balance text-sm leading-tight font-extrabold uppercase tracking-wider text-heading sm:text-xl lg:text-2xl 2xl:text-3xl">
              {institute.name}
            </p>
            <div className="mt-1 flex items-center justify-center gap-3">
              <span aria-hidden className="hidden h-px w-12 bg-linear-to-r from-transparent to-primary sm:block" />
              {/* On phones it may wrap after the status, but never inside "City-000000". */}
              <p className="text-xs font-semibold tracking-wide text-primary sm:text-sm">
                {institute.status && `(${institute.status}) `}
                <span className="whitespace-nowrap">
                  {institute.address.city}-{institute.address.postalCode}
                </span>
              </p>
              <span aria-hidden className="hidden h-px w-12 bg-linear-to-l from-transparent to-primary sm:block" />
            </div>
            {institute.accreditation && (
              <p className="mt-1.5 hidden items-center justify-center gap-1.5 text-xs sm:flex">
                <FiAward aria-hidden className="shrink-0 text-secondary" />
                {institute.accreditation}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 justify-self-end sm:gap-3">
            <QuickLinks menu={navigation.quickLinks} login={navigation.login} />
            <ButtonLink
              href={navigation.headerAction.href}
              size="sm"
              className="whitespace-nowrap"
              aria-label={navigation.headerAction.label}
              target={actionIsExternal ? '_blank' : undefined}
              rel={actionIsExternal ? 'noopener noreferrer' : undefined}
            >
              <FaGraduationCap aria-hidden className="text-base" />
              {/* Phones show just the icon, leaving room for the college name. */}
              <span className="hidden sm:inline">{navigation.headerAction.label}</span>
            </ButtonLink>
          </div>
        </div>
      </header>

      {/* Solid white: a backdrop blur behind a 95% white bar was barely visible but redrawn on every scroll frame. */}
      <div className="sticky top-0 z-40 border-y border-line bg-white shadow-sm">
        {/* Same width as the top bar, so the menu lines up with the logo and has room for every item. */}
        <div className="mx-auto flex h-12 w-full max-w-[96rem] items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-expanded={mobileOpen}
            className="flex h-9 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium text-heading transition-colors hover:border-primary hover:text-primary xl:hidden"
          >
            <FiMenu aria-hidden className="text-lg" />
            Menu
          </button>
          <DesktopNav items={navigation.main} />
          <LoginButton login={navigation.login} />
        </div>

        {/* How far down the page the visitor has scrolled, along the bottom edge of the menu bar. */}
        <ScrollProgress />
      </div>

      <MobileNav items={navigation.main} open={mobileOpen} onClose={closeMobile} />
    </>
  )
}
