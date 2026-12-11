import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import type { IconType } from 'react-icons'
import { FiMail, FiMapPin, FiPhone, FiPhoneCall } from 'react-icons/fi'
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
  value: string
  href?: string
}

/**
 * The left column of the Contact Us page: the college's name with a live "Open now" / "Closed now" status under it,
 * the address, phone and email, the offices to reach directly, and the office hours (today's row marked). It sits on the same navy-to-blue panel as the
 * inner pages' side menu (side-nav-surface), with a large faint phone outline turning into place in the corner.
 */
export function ContactInfoPanel({ institute, contact }: ContactInfoPanelProps) {
  const splashGone = useSplashGone()
  const now = useNow()
  const status = officeStatus(contact.hours, contact.timeZone, institute.locale, now)
  const today = clockIn(contact.timeZone, now).weekday
  const { phone, email } = institute.contact

  const mainRows: MainRow[] = [
    { icon: FiMapPin, label: 'Address', value: formatAddress(institute.address) },
    { icon: FiPhone, label: 'Phone', value: phone, href: toTelHref(phone) },
    { icon: FiMail, label: 'Email', value: email, href: `mailto:${email}` },
  ]

  return (
    <BlurFade direction="right" inView={false} className="min-w-0">
      <aside
        aria-labelledby="contact-panel-title"
        className="side-nav-surface relative isolate overflow-clip rounded-lg p-6 shadow-xl shadow-primary/20 sm:p-8"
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
        <BlurFade inView={false} delay={0.35} className="mt-4">
          <StatusPill status={status} />
        </BlurFade>

        <ul className="mt-7 space-y-5">
          {mainRows.map((row, index) => (
            <li key={row.label}>
              <BlurFade inView={false} delay={0.2 + index * 0.08}>
                <ContactRow {...row} />
              </BlurFade>
            </li>
          ))}
        </ul>

        {contact.offices.length > 0 && (
          <PanelPart title="Offices">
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
          </PanelPart>
        )}

        <PanelPart title="Office hours">
          <dl className="space-y-1 text-sm">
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
        </PanelPart>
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

function ContactRow({ icon: Icon, label, value, href }: MainRow) {
  return (
    <div className="group flex items-start gap-3.5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-lg text-white ring-1 ring-white/15 transition-colors duration-300 group-hover:bg-white group-hover:text-primary">
        <Icon aria-hidden />
      </span>
      <div className="min-w-0 pt-0.5">
        <p className="text-[11px] font-semibold tracking-wider text-white/55 uppercase">{label}</p>
        {href ? (
          <a href={href} className="mt-0.5 block text-sm font-medium break-all text-white transition-colors hover:text-white/80">
            {value}
          </a>
        ) : (
          <address className="mt-0.5 text-sm leading-relaxed text-white/90 not-italic">{value}</address>
        )}
      </div>
    </div>
  )
}

function PanelPart({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-7 border-t border-white/15 pt-6">
      <h3 className="mb-3 text-[11px] font-semibold tracking-widest text-white/60 uppercase">{title}</h3>
      {children}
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
