import { useEffect, useId, useState } from 'react'
import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import type { IconType } from 'react-icons'
import { FiBriefcase, FiChevronDown, FiClock, FiMail, FiMapPin, FiPhone, FiPhoneCall } from 'react-icons/fi'
import { BlurFade, TextReveal } from '@/components/ui'
import { useSplashGone } from '@/hooks'
import { cn, easeSmooth, formatAddress, toTelHref } from '@/lib'
import type { ContactContent } from '@/types/contact'
import type { Institute } from '@/types/institute'
import { clockIn, formatClock, officeStatus } from './officeStatus'
import type { OfficeStatus } from './officeStatus'

interface ContactInfoPanelProps {
  institute: Institute
  contact: ContactContent
}

interface MainRow {
  icon: IconType
  label: string
  /** One per line, e.g. two phone numbers. A value without a link is the address. */
  values: { text: string; href?: string }[]
}

interface InfoSection {
  id: string
  icon: IconType
  label: string
  content: ReactNode
}

/**
 * The left column of the Contact Us page: the college's name, the phone numbers, email and address, then an accordion
 * of the offices to reach directly and the office hours (today's row marked) - one open at a time, both closed at
 * first - and at the bottom a live "Open now" / "Closed now" status. It sits on the same navy-to-blue panel as the inner pages' side
 * menu (side-nav-surface), with a large faint phone outline turning into place in the corner. The panel fills the
 * height of its row, so it stands as tall as the contact form beside it.
 */
export function ContactInfoPanel({ institute, contact }: ContactInfoPanelProps) {
  const splashGone = useSplashGone()
  const now = useNow()
  const status = officeStatus(contact.hours, contact.timeZone, institute.locale, now)
  const today = clockIn(contact.timeZone, now).weekday
  const { phone, email } = institute.contact
  const [openId, setOpenId] = useState<string | null>(null)

  // The college's main number first, then the contact page's others (any repeat of it left out).
  const phones = [phone, ...(contact.phones ?? [])].filter((number, i, all) => number && all.indexOf(number) === i)

  const mainRows: MainRow[] = [
    { icon: FiPhone, label: 'Phone', values: phones.map((number) => ({ text: number, href: toTelHref(number) })) },
    { icon: FiMail, label: 'Email', values: [{ text: email, href: `mailto:${email}` }] },
    { icon: FiMapPin, label: 'Address', values: [{ text: formatAddress(institute.address) }] },
  ]

  const sections: InfoSection[] = []

  if (contact.offices.length > 0) {
    sections.push({
      id: 'offices',
      icon: FiBriefcase,
      label: 'Offices',
      content: (
        <ul className="divide-y divide-white/10">
          {contact.offices.map((office) => (
            <li key={office.id} className="py-2.5 first:pt-0 last:pb-0">
              <p className="text-sm font-semibold text-white">{office.name}</p>
              {/* Phone and email share a line when there is room. */}
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-white/70">
                {office.phone && (
                  <a href={toTelHref(office.phone)} className="inline-flex w-fit items-center gap-2 transition-colors hover:text-white">
                    <FiPhone aria-hidden className="shrink-0 text-xs" />
                    {office.phone}
                  </a>
                )}
                {office.email && (
                  <a href={`mailto:${office.email}`} className="inline-flex w-fit min-w-0 items-center gap-2 break-all transition-colors hover:text-white">
                    <FiMail aria-hidden className="shrink-0 text-xs" />
                    {office.email}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      ),
    })
  }

  sections.push({
    id: 'hours',
    icon: FiClock,
    label: 'Office hours',
    content: (
      <>
        {/* pr-2.5 leaves room for today's shaded row, which reaches a little past the text on both sides. */}
        <dl className="space-y-1 pr-2.5 text-sm">
          {contact.hours.map((entry) => {
            const isToday = entry.weekdays.includes(today)
            return (
              <div
                key={entry.days}
                className={cn(
                  '-mx-2.5 flex items-center justify-between gap-4 rounded-md px-2.5 py-1.5',
                  isToday ? 'bg-white/10 text-white' : 'text-white/75',
                )}
              >
                <dt className="flex items-center gap-2">
                  {entry.days}
                  {isToday && <span className="text-[10px] font-semibold tracking-wider text-white/60 uppercase">Today</span>}
                </dt>
                <dd className="font-medium whitespace-nowrap tabular-nums">
                  {entry.opens && entry.closes
                    ? `${formatClock(entry.opens, institute.locale)} - ${formatClock(entry.closes, institute.locale)}`
                    : 'Closed'}
                </dd>
              </div>
            )
          })}
        </dl>
        {contact.hoursNote && <p className="mt-3 text-xs text-white/55">{contact.hoursNote}</p>}
      </>
    ),
  })

  return (
    <BlurFade direction="right" inView={false} className="min-w-0">
      <aside
        aria-labelledby="contact-panel-title"
        className="side-nav-surface relative isolate flex h-full flex-col overflow-clip rounded-lg p-6 shadow-xl shadow-primary/20 sm:p-8"
      >
        <span aria-hidden className="side-nav-dots pointer-events-none absolute inset-0 -z-10" />
        <motion.span
          aria-hidden
          initial={{ opacity: 0, rotate: -40, scale: 0.8 }}
          animate={splashGone ? { opacity: 1, rotate: -12, scale: 1 } : undefined}
          transition={{ duration: 0.9, delay: 0.3, ease: easeSmooth }}
          className="pointer-events-none absolute -right-12 -bottom-12 -z-10 text-[12rem] text-white/6"
        >
          <FiPhoneCall />
        </motion.span>

        <p className="text-[11px] font-semibold tracking-widest text-white/60 uppercase">Get in touch</p>
        <h2 id="contact-panel-title" className="mt-2 text-xl leading-snug text-white sm:text-2xl">
          <TextReveal text={institute.name} inView={false} delay={0.15} />
        </h2>

        <ul className="mt-7 space-y-5">
          {mainRows.map((row, index) => (
            <li key={row.label}>
              <BlurFade inView={false} delay={0.2 + index * 0.08}>
                <ContactRow {...row} />
              </BlurFade>
            </li>
          ))}
        </ul>

        <div className="mt-7 divide-y divide-white/10 border-y border-white/10">
          {sections.map((section, index) => (
            <BlurFade key={section.id} inView={false} delay={0.2 + (mainRows.length + index) * 0.08}>
              <AccordionSection
                section={section}
                open={openId === section.id}
                onToggle={() => setOpenId((current) => (current === section.id ? null : section.id))}
              />
            </BlurFade>
          ))}
        </div>

        {/* mt-auto: at the very bottom of the panel, however tall the form beside it makes it. */}
        <BlurFade inView={false} delay={0.2 + (mainRows.length + sections.length) * 0.08} className="mt-auto pt-7">
          <StatusPill status={status} />
        </BlurFade>
      </aside>
    </BlurFade>
  )
}

/** The current time, refreshed every minute, so the open/closed status changes while the page is open. */
function useNow(): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  return now
}

function ContactRow({ icon: Icon, label, values }: MainRow) {
  return (
    <div className="group flex items-start gap-3.5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-lg text-white ring-1 ring-white/15 transition-colors duration-300 group-hover:bg-white group-hover:text-primary">
        <Icon aria-hidden />
      </span>
      <div className="min-w-0 pt-0.5">
        <p className="text-[11px] font-semibold tracking-wider text-white/55 uppercase">{label}</p>
        {values.map(({ text, href }) =>
          href ? (
            <a
              key={text}
              href={href}
              className="mt-0.5 block w-fit text-sm font-medium break-all text-white transition-colors hover:text-white/80"
            >
              {text}
            </a>
          ) : (
            <address key={text} className="mt-0.5 text-sm leading-relaxed text-white/90 not-italic">
              {text}
            </address>
          ),
        )}
      </div>
    </div>
  )
}

interface AccordionSectionProps {
  section: InfoSection
  open: boolean
  onToggle: () => void
}

/** One row of the panel's accordion: the icon, the label and a chevron; a click opens or closes what is under it. */
function AccordionSection({ section, open, onToggle }: AccordionSectionProps) {
  const baseId = useId()
  const buttonId = `${baseId}-button`
  const regionId = `${baseId}-region`
  const Icon = section.icon

  return (
    <div>
      <h3>
        <button
          type="button"
          id={buttonId}
          aria-expanded={open}
          aria-controls={regionId}
          onClick={onToggle}
          className="group flex w-full cursor-pointer items-center gap-3.5 rounded-lg py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg ring-1 transition-colors duration-300',
              open ? 'bg-white text-primary ring-white' : 'bg-white/10 text-white ring-white/15 group-hover:bg-white/20',
            )}
          >
            <Icon aria-hidden />
          </span>
          <span className="flex-1 text-sm font-semibold text-white">{section.label}</span>
          <FiChevronDown
            aria-hidden
            className={cn(
              'shrink-0 transition-transform duration-300 ease-smooth motion-reduce:transition-none',
              open ? 'rotate-180 text-white' : 'text-white/60 group-hover:text-white',
            )}
          />
        </button>
      </h3>

      {/* Animating grid rows from 0fr to 1fr opens the section to its natural height. */}
      <div
        id={regionId}
        role="region"
        aria-labelledby={buttonId}
        className={cn(
          'grid transition-[grid-template-rows,visibility] duration-400 ease-smooth motion-reduce:transition-none',
          open ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          {/* Lined up under the label, past the icon. */}
          <div className="pb-4 pl-13.5">{section.content}</div>
        </div>
      </div>
    </div>
  )
}

/** "Open now" with a softly pulsing green dot, or "Closed now" with a still amber one. */
function StatusPill({ status }: { status: OfficeStatus }) {
  return (
    <p
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold',
        status.open ? 'bg-emerald-400/15 text-emerald-100' : 'bg-white/10 text-white/80',
      )}
    >
      <span aria-hidden className="relative flex h-2 w-2">
        {status.open && <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:hidden" />}
        <span className={cn('relative h-2 w-2 rounded-full', status.open ? 'bg-emerald-400' : 'bg-amber-400')} />
      </span>
      {status.label}
    </p>
  )
}
