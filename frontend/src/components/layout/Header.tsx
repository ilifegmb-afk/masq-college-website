import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { FaGraduationCap } from 'react-icons/fa6'
import { FiAward, FiChevronRight, FiMenu } from 'react-icons/fi'
import { AppLink, ButtonLink, ScrollProgress } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { cn } from '@/lib'
import type { HeaderLayout } from '@/types/navigation'
import { DesktopNav } from './DesktopNav'
import { HeaderLogos } from './HeaderLogos'
import { LoginButton } from './LoginButton'
import { LogoShine } from './LogoShine'
import { MobileNav } from './MobileNav'
import { QuickLinks } from './QuickLinks'

/** Limits of the college name's type size on phones, where it is sized to fit one line (see Header). */
const PHONE_NAME_MIN = 6
const PHONE_NAME_MAX = 15

/**
 * Two rows: the college logo and name block, then the shortcut links (IQAC, NIRF, ...), Quick Links and Admission
 * buttons on the right (scrolls away with the page); then the menu bar with the Login button, which stays at the top
 * of the window while scrolling. `layout` picks one of the designs described at HeaderLayout.
 */
export function Header({ layout }: { layout: HeaderLayout }) {
  const { institute, navigation } = useSite()
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeMobile = useCallback(() => setMobileOpen(false), [])
  // The phone menu (some 400 elements) is built only once it is wanted: when the pointer reaches the Menu button, a
  // finger touches it or it gets keyboard focus, a moment before the click opens it, so it still slides in. Until
  // then the page does not build it on every visit.
  const [mobileBuilt, setMobileBuilt] = useState(false)
  const buildMobile = useCallback(() => setMobileBuilt(true), [])
  const accreditationLines = (institute.accreditation ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  // From the admin's institute template; without them the theme colours of the classes apply.
  const nameStyle = { color: institute.colors?.primary }
  const detailStyle = { color: institute.colors?.secondary }

  const alignLeft = layout === 'left'
  // The first four links of the top bar, in two rows of two. The "topbar" design has them in the top bar, so not here
  // as well.
  const shortcuts = layout === 'topbar' ? [] : navigation.topBarLinks.slice(0, 4)

  // The logo is as tall as the name block beside it, so the two line up with the same gap above and below. The name's
  // height depends on how its lines wrap, so it is measured (and again whenever it changes), before the first paint.
  const brandRef = useRef<HTMLDivElement>(null)
  const nameRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const brand = brandRef.current
    const name = nameRef.current
    if (!brand || !name) return
    const fit = () => brand.style.setProperty('--logo-size', `${name.offsetHeight}px`)
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(name)
    return () => observer.disconnect()
  }, [])

  // On phones the name stays on one line: its type is as large as the room beside the logos allows (within limits). It
  // is measured again whenever that room or the name's width changes (a turned phone, the font arriving).
  const nameTextRef = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const box = nameRef.current
    const text = nameTextRef.current
    if (!box || !text) return
    const phone = window.matchMedia('(width < 40rem)')
    const fit = () => {
      const width = text.getBoundingClientRect().width
      if (!phone.matches || !width) return
      // The name's width grows in step with its type size, so one measurement gives the size that fills the room; 2%
      // is left over for rounding.
      const size = (parseFloat(getComputedStyle(text).fontSize) * box.clientWidth * 0.98) / width
      box.style.setProperty('--name-size', `${Math.min(PHONE_NAME_MAX, Math.max(PHONE_NAME_MIN, size)).toFixed(2)}px`)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    observer.observe(text)
    document.fonts.addEventListener('loadingdone', fit)
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', fit)
    }
  }, [institute.name])

  // The highlighted header button; the admin may leave it out.
  const action = navigation.headerAction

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

        {/* A fixed width (1440px), a little wider than the page's content: on large screens the logo and the buttons
            keep a gap from the screen's edges.
            Columns: logo, name and accreditation logos (large screens) in one row | shortcut links (extra large
            screens) | buttons. */}
        <div
          className={cn(
            'mx-auto grid w-full max-w-360 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-2 sm:gap-6 sm:px-6 sm:py-1 lg:px-8',
            shortcuts.length > 0 && 'xl:grid-cols-[minmax(0,1fr)_auto_auto]',
          )}
        >
          {/* The college logo, the name and the accreditation logos (NIRF, NAAC), with the same space between each. */}
          <div ref={brandRef} className="flex min-w-0 items-center gap-2 sm:gap-8 lg:gap-14">
            <AppLink
              href="/"
              aria-label={`${institute.name} home page`}
              className="relative block shrink-0 transition-transform hover:scale-105"
            >
              {/* As tall as the name block beside it (--logo-size, see above), so both have the same gap above and
                  below; within limits, so it never squeezes the name on small screens. */}
              <img
                src={institute.logoUrl}
                alt=""
                className="block size-(--logo-size) max-h-14 min-h-10 max-w-14 min-w-10 object-contain drop-shadow-md sm:max-h-20 sm:max-w-20 lg:max-h-26 lg:max-w-26"
              />
              <LogoShine src={institute.logoUrl} />
            </AppLink>

            {/* e.g. MASQ COLLEGE / (Sponsored by ...) / Accredited with ... | Affiliated to ... / (Autonomous) City, State - PIN.
                The accreditation comes from the admin and may hold several lines; each is shown on its own line.
                On phones the name is on one line (sized to fit, see above) and the address in the same size (at most
                11px). */}
            <div ref={nameRef} className={cn('min-w-0 max-sm:flex-1', alignLeft ? 'text-left' : 'text-center')}>
              <p
                style={nameStyle}
                className={cn(
                  'text-balance text-[13px] leading-tight font-extrabold uppercase tracking-wide text-primary max-sm:text-(length:--name-size,13px) max-sm:tracking-normal max-sm:whitespace-nowrap sm:text-xl sm:tracking-wider',
                  // A size larger only when the shortcut links are not there: the header's width is fixed, so with
                  // them it never has room for the larger name.
                  shortcuts.length === 0 && 'lg:text-2xl',
                )}
              >
                {/* Measured on phones (an inline-block, so its width can be watched). */}
                <span ref={nameTextRef} className="max-sm:inline-block">
                  {institute.name}
                </span>
              </p>
              {accreditationLines.length > 0 && (
                <div style={detailStyle} className="mt-0.5 hidden text-xs font-bold text-secondary sm:block">
                  {accreditationLines.map((line, index) => (
                    <p key={line} className={cn('flex items-center gap-1.5', !alignLeft && 'justify-center')}>
                      {/* The award icon marks the last line (the grade), not the sponsor line above it. */}
                      {index === accreditationLines.length - 1 && <FiAward aria-hidden className="shrink-0" />}
                      {line}
                    </p>
                  ))}
                </div>
              )}
              {/* On phones it may wrap after the status or the city, but never inside "State - PIN". */}
              <p
                style={detailStyle}
                className="mt-0.5 text-[11px] font-bold text-secondary max-sm:text-[min(11px,var(--name-size,11px))] sm:text-xs"
              >
                {institute.status && `(${institute.status}) `}
                {institute.address.city}
                {institute.address.state && ', '}
                <span className="whitespace-nowrap">
                  {[institute.address.state, institute.address.postalCode].filter(Boolean).join(' - ')}
                </span>
              </p>
            </div>

            <HeaderLogos logos={navigation.headerLogos} />
          </div>

          {/* The first shortcuts of the top bar as plain text links in two rows of two, each with a small
              light grey arrow; on hover the text turns blue and a thin gradient line grows in beneath it. Hidden
              below extra large screens to leave room for the name. */}
          {shortcuts.length > 0 && (
            <nav aria-label="Shortcuts" className="hidden xl:block">
              <ul className="grid grid-cols-2 gap-x-7 gap-y-2.5">
                {shortcuts.map((link) => (
                  <li key={`${link.label}-${link.href}`} className="leading-none">
                    <AppLink
                      href={link.href}
                      newTab={link.newTab}
                      className="group inline-flex items-center gap-2 text-[11px] font-semibold tracking-wide text-heading uppercase transition-colors hover:text-primary"
                    >
                      <FiChevronRight
                        aria-hidden
                        className="shrink-0 text-xs text-body/35 transition duration-200 group-hover:translate-x-0.5 group-hover:text-primary"
                      />
                      <span className="relative pb-0.5">
                        {link.label}
                        <span
                          aria-hidden
                          className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-linear-to-r from-primary to-secondary transition-transform duration-300 group-hover:scale-x-100"
                        />
                      </span>
                    </AppLink>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="flex items-center gap-2 justify-self-end sm:gap-3">
            <QuickLinks menu={navigation.quickLinks} login={navigation.login} />
            {/* Not on phones, leaving room for the college name (the menu and the admission owl lead there too). */}
            {action && (
              <ButtonLink
                href={action.href}
                size="sm"
                className="whitespace-nowrap max-sm:hidden"
                target={action.newTab ? '_blank' : undefined}
                rel={action.newTab ? 'noopener noreferrer' : undefined}
              >
                <FaGraduationCap aria-hidden className="text-base" />
                {action.label}
              </ButtonLink>
            )}
          </div>
        </div>
      </header>

      {/* Solid white: a backdrop blur behind a 95% white bar was barely visible but redrawn on every scroll frame. */}
      {/* data-menu-bar: the Academics panel opens just below this bar. */}
      <div data-menu-bar className="sticky top-0 z-40 border-y border-line bg-white shadow-sm">
        {/* Same width as the top bar, so the menu lines up with the logo and has room for every item. */}
        <div className="mx-auto flex h-12 w-full max-w-360 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onPointerEnter={buildMobile}
            onPointerDown={buildMobile}
            onFocus={buildMobile}
            onClick={() => {
              setMobileBuilt(true)
              setMobileOpen(true)
            }}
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

      {mobileBuilt && <MobileNav items={navigation.main} open={mobileOpen} onClose={closeMobile} />}
    </>
  )
}
