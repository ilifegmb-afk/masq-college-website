import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { FiMail, FiPhone, FiPhoneCall } from 'react-icons/fi'
import { AppLink, ButtonLink, ScrollHint } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { usePrefersReducedMotion, useScrollHint } from '@/hooks'
import { cn, easeSmooth, toTelHref } from '@/lib'
import type { LinkItem } from '@/types/common'

/**
 * Slim strip above the header on the brand gradient (blue to violet to blue, like the thin strip the other designs
 * have at the top), in white text: the college email and phone number on the left, the admin's shortcut links (IQAC,
 * NIRF, Alumni, ...) on the right.
 * Below tablet width the email and phone are icons only; the phone icon opens a small popup with the number and a
 * Call button, so a stray tap does not start a call. The links never wrap: when there are more than fit, they scroll
 * sideways, fading at the edges, with a small swipe hint at the right end.
 * It scrolls away with the page.
 * Shown only with the "topbar" header design.
 */
export function TopBar() {
  const { institute, navigation } = useSite()
  const { email, phone } = institute.contact

  return (
    <div className="bg-linear-to-r from-primary via-secondary to-primary text-xs font-medium text-white">
      {/* The same fixed width as the header below it. */}
      <div className="mx-auto flex h-9 w-full max-w-360 items-center justify-between gap-3 px-4 sm:px-6 md:gap-6 lg:px-8">
        {/* Phones show just the icons, in round tap targets (pulled left so the first icon lines up with the logo). */}
        <div className="-ml-2 flex shrink-0 items-center md:ml-0 md:gap-6">
          <a
            href={`mailto:${email}`}
            aria-label={`Email ${email}`}
            className="flex items-center gap-2 transition-colors hover:text-white/75 max-md:size-8 max-md:justify-center max-md:rounded-full max-md:hover:bg-white/10"
          >
            <FiMail aria-hidden className="shrink-0 text-sm text-white/85" />
            <span className="hidden md:inline">{email}</span>
          </a>
          <a
            href={toTelHref(phone)}
            aria-label={`Call ${phone}`}
            className="hidden items-center gap-2 transition-colors hover:text-white/75 md:flex"
          >
            <FiPhone aria-hidden className="shrink-0 text-sm text-white/85" />
            <span>{phone}</span>
          </a>
          <PhonePopup phone={phone} />
        </div>

        {navigation.topBarLinks.length > 0 && <ShortcutLinks links={navigation.topBarLinks} />}
      </div>
    </div>
  )
}

/**
 * The admin's shortcut links. The row bleeds to the screen edge so links that do not fit run off it and scroll
 * sideways; then an edge with links hidden past it fades out, and a small swipe hint shows at the right end
 * (ScrollHint).
 */
function ShortcutLinks({ links }: { links: LinkItem[] }) {
  const rowRef = useRef<HTMLElement>(null)
  const { more, fade } = useScrollHint(rowRef)

  return (
    <div className="relative -mr-4 min-w-0 sm:-mr-6 lg:-mr-8">
      <nav
        ref={rowRef}
        aria-label="Shortcuts"
        style={fade}
        className="overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden"
      >
        <ul className="flex w-max items-center divide-x divide-white/35">
          {links.map((link) => (
            <li
              key={`${link.label}-${link.href}`}
              className="px-2.5 whitespace-nowrap last:pr-4 sm:px-3 sm:last:pr-6 lg:last:pr-8"
            >
              <AppLink href={link.href} newTab={link.newTab} className="font-medium transition-colors hover:text-white/75">
                {link.label}
              </AppLink>
            </li>
          ))}
        </ul>
      </nav>
      <ScrollHint show={more} onDark />
    </div>
  )
}

/** The popup drops in from just under the icon. */
const panelVariants: Variants = {
  closed: { opacity: 0, transform: 'translateY(-6px) scale(0.97)', transition: { duration: 0.15 } },
  open: { opacity: 1, transform: 'translateY(0px) scale(1)', transition: { duration: 0.25, ease: easeSmooth } },
}

const stillVariants: Variants = {
  closed: { opacity: 0, transition: { duration: 0.15 } },
  open: { opacity: 1, transition: { duration: 0.2 } },
}

/**
 * Phones and small tablets: the phone icon opens a small popup with the number and a Call button; only the button
 * opens the dialer. The popup closes on Escape, on a tap outside it, or once Call is tapped.
 */
function PhonePopup({ phone }: { phone: string }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const titleId = useId()
  const still = usePrefersReducedMotion()
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      close()
      buttonRef.current?.focus()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, close])

  return (
    <div ref={rootRef} className="relative md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Phone number"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'flex size-8 items-center justify-center rounded-full transition-colors hover:bg-white/10',
          open && 'bg-white/15',
        )}
      >
        <FiPhone aria-hidden className="text-sm text-white/85" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            role="group"
            aria-labelledby={titleId}
            variants={still ? stillVariants : panelVariants}
            initial="closed"
            animate="open"
            exit="closed"
            // Above the header (z-50), which it hangs over.
            className="absolute top-full left-0 z-60 mt-1.5 w-56 origin-top-left rounded-xl bg-white p-4 text-body shadow-2xl ring-1 ring-heading/5"
          >
            {/* A small pointer up to the icon. */}
            <span aria-hidden className="absolute -top-1.5 left-2.5 size-3 rotate-45 rounded-sm bg-white" />

            <p id={titleId} className="text-[11px] font-semibold uppercase tracking-widest">
              Call us
            </p>
            <p className="mt-1 text-lg font-semibold text-heading">{phone}</p>
            <ButtonLink href={toTelHref(phone)} size="sm" onClick={close} className="mt-3 w-full">
              <FiPhoneCall aria-hidden className="text-base" />
              Call
            </ButtonLink>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
