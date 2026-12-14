import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FiArrowLeft, FiArrowRight, FiHome, FiMenu, FiX } from 'react-icons/fi'
import { AppLink, Container, ScrollProgress } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { cn } from '@/lib'
import { LogoShine } from './LogoShine'

/** A link to one section of the page; the id is the id of a <section> inside <main>. */
export interface StandaloneLink {
  id: string
  label: string
}

export interface StandaloneHeaderProps {
  /** The page's name beside the logo, e.g. "Alumni Association", with the college name under it. Without it, the
   * college name alone is shown. */
  title?: string
  /** Links to the page's sections, in page order. Without them the header is just the name and the button. */
  links?: StandaloneLink[]
  /** The button at the right end (e.g. Register or Apply Now). It is shown on every screen size. */
  action: ReactNode
}

/**
 * The simple header of a standalone page (Alumni, Admission), in place of the college header: the logo with the page's
 * name (or the college name), a way back to the college website and the page's main button. Pages with section links
 * also get the links (the one on screen is underlined); on phones and tablets those, and the way back, open from a
 * menu button.
 * It stays at the top of the window, with a reading-progress line along its bottom edge.
 */
export function StandaloneHeader({ title, links = [], action }: StandaloneHeaderProps) {
  const { institute } = useSite()
  const hasLinks = links.length > 0
  const name = title ?? institute.name
  const [activeId, setActiveId] = useState('')
  const [scrolled, setScrolled] = useState(() => window.scrollY > 8)
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  // The current section is the one crossing a thin band a little above the middle of the window. Every section of
  // the page is watched, so no link stays underlined over a section that has none (such as the top of the page).
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id)
        }
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )
    document.querySelectorAll('main section[id]').forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  // A soft shadow under the header once the page has scrolled.
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  // Escape closes the phone menu.
  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  return (
    // data-menu-bar: a pinned photo gallery (DetailGallery) stops just below this header, as below the college menu bar.
    <header
      data-menu-bar
      className={cn(
        'sticky top-0 z-40 border-b bg-white transition-[box-shadow,border-color] duration-300',
        scrolled ? 'border-transparent shadow-[0_10px_30px_-18px_rgb(20_40_107/0.35)]' : 'border-line',
      )}
    >
      {/* The same fixed width as the college header (1440px), so on large screens the logo and the button keep a gap
          from the screen's edges. */}
      <Container wide className="flex h-16 items-center gap-3 sm:gap-4 lg:h-[4.5rem]">
        <a
          href="#top"
          onClick={closeMenu}
          className="group flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <span className="relative block shrink-0 transition-transform group-hover:scale-105">
            <img src={institute.logoUrl} alt="" className="block h-10 w-10 object-contain lg:h-11 lg:w-11" />
            {/* The same band of light as on the college header's logo, sweeping across it every few seconds. */}
            <LogoShine src={institute.logoUrl} />
          </span>
          <span aria-hidden className="hidden h-9 w-px shrink-0 bg-line sm:block" />
          <span className="min-w-0 leading-tight">
            <span className="line-clamp-2 text-sm font-bold tracking-tight text-heading sm:line-clamp-1 sm:text-base">{name}</span>
            {title && <span className="hidden max-w-xs truncate text-xs text-body sm:block">{institute.name}</span>}
          </span>
        </a>

        {hasLinks && (
          <nav aria-label={name} className="mx-auto hidden lg:block">
            <ul className="flex items-center gap-1">
              {links.map(({ id, label }) => {
                const active = activeId === id
                return (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      aria-current={active ? 'location' : undefined}
                      className={cn(
                        'relative block rounded-md px-4 py-2 text-sm font-medium transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary',
                        active ? 'text-primary' : 'text-heading',
                      )}
                    >
                      {label}
                      {active && (
                        <motion.span
                          layoutId="standalone-nav-line"
                          className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-linear-to-r from-primary to-secondary"
                        />
                      )}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}

        <div className={cn('ml-auto flex shrink-0 items-center gap-2 sm:gap-5', hasLinks && 'lg:ml-0')}>
          {/* With section links, smaller screens find this in the menu. Without them (Admission) there is no menu, so it
              is always shown: a home button on phones, where the college name and the button leave no room for text. */}
          <AppLink
            href="/"
            aria-label="Back to the college website"
            className={cn(
              'items-center gap-1.5 text-sm font-medium text-body transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary',
              hasLinks
                ? 'hidden xl:inline-flex'
                : 'max-sm:grid max-sm:h-10 max-sm:w-10 max-sm:place-items-center max-sm:rounded-lg max-sm:text-xl max-sm:text-heading max-sm:hover:bg-surface sm:inline-flex',
            )}
          >
            <FiArrowLeft aria-hidden className={cn(!hasLinks && 'max-sm:hidden')} />
            {!hasLinks && <FiHome aria-hidden className="sm:hidden" />}
            <span className={cn(!hasLinks && 'max-sm:hidden')}>College website</span>
          </AppLink>
          {action}
          {hasLinks && (
            <button
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="standalone-menu"
              onClick={() => setMenuOpen((open) => !open)}
              className="grid h-10 w-10 place-items-center rounded-lg text-xl text-heading transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-primary lg:hidden"
            >
              {menuOpen ? <FiX aria-hidden /> : <FiMenu aria-hidden />}
            </button>
          )}
        </div>
      </Container>

      <ScrollProgress />

      <AnimatePresence>
        {hasLinks && menuOpen && (
          <motion.nav
            id="standalone-menu"
            aria-label={name}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
            transition={{ duration: 0.25 }}
            className="absolute inset-x-0 top-full border-y border-line bg-white shadow-lg lg:hidden"
          >
            <Container className="py-3">
              <ul>
                {links.map(({ id, label }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      onClick={closeMenu}
                      className={cn(
                        'flex items-center justify-between rounded-lg px-3 py-3 font-medium transition-colors hover:bg-surface',
                        activeId === id ? 'text-primary' : 'text-heading',
                      )}
                    >
                      {label}
                      <FiArrowRight aria-hidden className="text-body/60" />
                    </a>
                  </li>
                ))}
              </ul>
              <AppLink
                href="/"
                className="mt-2 flex items-center gap-2 border-t border-line px-3 pt-4 pb-2 text-sm font-medium text-body transition-colors hover:text-primary"
              >
                <FiArrowLeft aria-hidden />
                Back to the college website
              </AppLink>
            </Container>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
