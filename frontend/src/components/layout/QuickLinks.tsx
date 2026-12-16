import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { FiChevronDown, FiExternalLink, FiGrid } from 'react-icons/fi'
import { AppLink, Button } from '@/components/ui'
import { cn, DefaultLinkIcon, easeSmooth, linkIcons } from '@/lib'
import type { LoginMenu, QuickLinksMenu } from '@/types/navigation'

interface QuickLinksProps {
  menu: QuickLinksMenu
  login: LoginMenu
}

/** The panel drops in from just under the button; its tiles follow one after another. */
const panelVariants: Variants = {
  closed: { opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.15 } },
  open: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.3, ease: easeSmooth, staggerChildren: 0.025, delayChildren: 0.05 },
  },
}

const tileVariants: Variants = {
  // Quick on the way out: the panel waits for its tiles before it is removed.
  closed: { opacity: 0, y: 6, transition: { duration: 0.1 } },
  open: { opacity: 1, y: 0, transition: { duration: 0.3, ease: easeSmooth } },
}

/**
 * The Quick Links button in the header. It opens a panel just below it: the login choices first, then a grid of
 * shortcuts without borders. The panel closes on Escape, on a click outside it, or when a link is chosen.
 */
export function QuickLinks({ menu, login }: QuickLinksProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      close()
      // Back to the button, so keyboard users are not left stranded.
      rootRef.current?.querySelector('button')?.focus()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, close])

  // Nothing to show until the admin adds links.
  if (menu.links.length === 0 && login.options.length === 0) return null

  return (
    // On phones the panel hangs from the whole header (it is the nearest positioned box), so it can span the screen
    // width; from tablet width it hangs from this button.
    <div ref={rootRef} className="sm:relative">
      <Button
        variant="outline"
        size="sm"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={menu.label}
        onClick={() => setOpen((value) => !value)}
        className="whitespace-nowrap bg-white max-sm:px-2.5"
      >
        <FiGrid aria-hidden className="text-base" />
        {/* Phones show just the icon, leaving room for the college name. */}
        <span className="hidden sm:inline">{menu.label}</span>
        <FiChevronDown aria-hidden className={cn('hidden transition-transform duration-300 sm:block', open && 'rotate-180')} />
      </Button>

      <AnimatePresence>
        {open && (
          <motion.nav
            id={panelId}
            aria-label={menu.label}
            variants={panelVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="absolute inset-x-4 top-full z-50 mt-1 origin-top rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-heading/5 sm:inset-x-auto sm:right-0 sm:mt-3 sm:w-[27rem] sm:origin-top-right sm:p-5"
          >
            {/* A small pointer up to the button. */}
            <span aria-hidden className="absolute -top-1.5 right-8 hidden h-3 w-3 rotate-45 rounded-sm bg-white sm:block" />

            {login.options.length > 0 && (
              <>
                <p className="px-1 text-[11px] font-semibold uppercase tracking-widest text-body">{login.label}</p>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {login.options.map((option) => {
                    const Icon = linkIcons[option.icon] ?? DefaultLinkIcon
                    return (
                      <motion.li key={option.id} variants={tileVariants}>
                        <a
                          href={option.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={close}
                          className="group flex items-center gap-2.5 rounded-xl bg-linear-to-br from-primary to-secondary p-3 shadow-md shadow-primary/25 transition hover:-translate-y-0.5 hover:shadow-lg motion-reduce:hover:translate-y-0"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-lg text-primary shadow-sm transition-transform group-hover:scale-105">
                            <Icon aria-hidden />
                          </span>
                          <span className="min-w-0 flex-1 text-[13px] font-semibold whitespace-nowrap text-white">
                            {option.label}
                          </span>
                          <FiExternalLink aria-hidden className="shrink-0 text-white" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      </motion.li>
                    )
                  })}
                </ul>
              </>
            )}

            {menu.links.length > 0 && (
              <>
                <p className={cn('px-1 text-[11px] font-semibold uppercase tracking-widest text-body', login.options.length > 0 && 'mt-5')}>
                  {menu.label}
                </p>
                {/* Three to a row; a shorter last row is centred. */}
                <ul className="mt-2 flex flex-wrap justify-center gap-y-1">
                  {menu.links.map((link) => {
                    const Icon = linkIcons[link.icon] ?? DefaultLinkIcon
                    return (
                      <motion.li key={link.id} variants={tileVariants} className="w-1/3 px-0.5">
                        <AppLink
                          href={link.href}
                          newTab={link.newTab}
                          onClick={close}
                          className="group flex h-full flex-col items-center gap-2 rounded-xl px-1 py-3 text-center transition-colors hover:bg-surface"
                        >
                          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-lg text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                            <Icon aria-hidden />
                          </span>
                          <span className="text-[11px] font-medium leading-tight text-heading transition-colors group-hover:text-primary">
                            {link.label}
                          </span>
                        </AppLink>
                      </motion.li>
                    )
                  })}
                </ul>
              </>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  )
}
