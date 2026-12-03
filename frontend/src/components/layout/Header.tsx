import { useCallback, useState } from 'react'
import { FaGraduationCap } from 'react-icons/fa6'
import { FiAward, FiMenu } from 'react-icons/fi'
import { AppLink, ButtonLink, ScrollProgress } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { cn } from '@/lib'
import type { HeaderLayout } from '@/types/navigation'
import { DesktopNav } from './DesktopNav'
import { HeaderLogos } from './HeaderLogos'
import { LoginButton } from './LoginButton'
import { MobileNav } from './MobileNav'
import { QuickLinks } from './QuickLinks'

/**
 * Two rows: the college logo and name block, then the shortcut links (IQAC, NIRF, ...), Quick Links and Admission
 * buttons on the right (scrolls away with the page); then the menu bar with the Login button, which stays at the top
 * of the window while scrolling. `layout` picks one of the designs described at HeaderLayout.
 */
export function Header({ layout }: { layout: HeaderLayout }) {
  const { institute, navigation } = useSite()
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeMobile = useCallback(() => setMobileOpen(false), [])
  const accreditationLines = (institute.accreditation ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  const alignLeft = layout === 'left'
  // Exactly the links of the top bar. The "topbar" design has them in the top bar, so not here as well.
  const shortcuts = layout === 'topbar' ? [] : navigation.topBarLinks

  // The highlighted header button opens in a new tab only if it leads to another website.
  const actionIsExternal = navigation.headerAction.href.startsWith('http')

  return (
    <>
      {/* Thin brand-coloured strip along the very top of the page (the top bar takes its place in "topbar"). */}
      {layout !== 'topbar' && <div aria-hidden className="h-1 bg-linear-to-r from-primary via-secondary to-primary" />}

      {/* z-50 (and no overflow-hidden) so the Quick Links panel can drop down over the menu bar below. */}
      <header className="relative isolate z-50 bg-linear-to-r from-primary/5 via-white to-secondary/5">
        {/* Dotted texture on both sides, fading out behind the name. */}
        <div
          aria-hidden
          className="dot-pattern absolute inset-0 -z-10 [mask-image:linear-gradient(to_right,black,transparent_35%,transparent_65%,black)]"
        />

        {/* Wider than the page container, so the logo and the buttons sit closer to the screen edges.
            Columns: logo | name | accreditation logos (large screens) | shortcut links (extra large screens) | buttons. */}
        <div
          className={cn(
            'mx-auto grid w-full max-w-[96rem] grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-1 sm:gap-6 sm:px-6 lg:grid-cols-[auto_1fr_auto_auto]',
            shortcuts.length > 0 && 'xl:grid-cols-[auto_1fr_auto_auto_auto]',
          )}
        >
          <AppLink
            href="/"
            aria-label={`${institute.name} home page`}
            className="relative block justify-self-start transition-transform hover:scale-105"
          >
            <img src={institute.logoUrl} alt="" className="h-12 w-12 object-contain drop-shadow-md sm:h-16 sm:w-16 lg:h-20 lg:w-20" />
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

          {/* e.g. MASQ COLLEGE / (Sponsored by ...) / Accredited with ... | Affiliated to ... / (Autonomous) City, State - PIN.
              The accreditation comes from the admin and may hold several lines; each is shown on its own line. */}
          <div
            className={cn(
              'min-w-0',
              alignLeft ? 'text-left' : 'text-center',
              // Nudged towards the true middle of the window when the links take up room on the right.
              !alignLeft && shortcuts.length > 0 && 'xl:-translate-x-4',
            )}
          >
            <p
              className={cn(
                'text-balance text-sm leading-tight font-extrabold uppercase tracking-wider text-[#389909] sm:text-xl',
                // A size smaller when the links are there too, until the window is wide enough for everything.
                shortcuts.length > 0 ? '2xl:text-2xl' : 'lg:text-2xl',
              )}
            >
              {institute.name}
            </p>
            {accreditationLines.length > 0 && (
              <div className="mt-0.5 hidden text-xs font-bold text-heading sm:block">
                {accreditationLines.map((line, index) => (
                  <p key={line} className={cn('flex items-center gap-1.5', !alignLeft && 'justify-center')}>
                    {/* The award icon marks the last line (the grade), not the sponsor line above it. */}
                    {index === accreditationLines.length - 1 && <FiAward aria-hidden className="shrink-0 text-secondary" />}
                    {line}
                  </p>
                ))}
              </div>
            )}
            {/* On phones it may wrap after the status or the city, but never inside "State - PIN". */}
            <p className="mt-0.5 text-xs font-bold text-heading">
              {institute.status && `(${institute.status}) `}
              {institute.address.city}
              {institute.address.state && ', '}
              <span className="whitespace-nowrap">
                {[institute.address.state, institute.address.postalCode].filter(Boolean).join(' - ')}
              </span>
            </p>
          </div>

          <HeaderLogos logos={navigation.headerLogos} />

          {/* The same shortcuts as the top bar, in small type laid out like a borderless table: two columns, two
              rows. Hidden below extra large screens to leave room for the name. */}
          {shortcuts.length > 0 && (
            <nav aria-label="Shortcuts" className="hidden xl:block">
              <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5">
                {shortcuts.map((link) => (
                  <li key={link.label} className="leading-none">
                    <AppLink
                      href={link.href}
                      className="text-[11px] font-semibold uppercase tracking-wide text-heading transition-colors hover:text-primary"
                    >
                      {link.label}
                    </AppLink>
                  </li>
                ))}
              </ul>
            </nav>
          )}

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
      {/* data-menu-bar: the Academics panel opens just below this bar. */}
      <div data-menu-bar className="sticky top-0 z-40 border-y border-line bg-white shadow-sm">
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
          <DesktopNav items={navigation.main} academicsPanel={navigation.academicsPanel} />
          <LoginButton login={navigation.login} />
        </div>

        {/* How far down the page the visitor has scrolled, along the bottom edge of the menu bar. */}
        <ScrollProgress />
      </div>

      <MobileNav items={navigation.main} open={mobileOpen} onClose={closeMobile} />
    </>
  )
}
