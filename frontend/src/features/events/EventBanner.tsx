import { motion } from 'motion/react'
import type { IconType } from 'react-icons'
import { FiArrowUpRight, FiCalendar, FiClock, FiFileText, FiMapPin } from 'react-icons/fi'
import { BlurFade, ButtonLink, TextReveal } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { useFormatters, useSplashGone } from '@/hooks'
import { countdown, daysUntil, easeSmooth } from '@/lib'
import type { EventItem } from '@/types/home'

/**
 * The banner at the top of an event's page, in the place of the department banner: a plain photo from the event (its
 * poster when it has no photos), with the text on a small, lightly tinted panel at its lower left: the kind of event
 * and the department, the title, the time, venue and status as chips, a tear-off calendar with the date and the
 * brochure button. On desktop the poster stands framed on the right, tipped slightly.
 * As the page opens, the photo settles from a slight zoom and the text rises into place.
 */
export function EventBanner({ event }: { event: EventItem }) {
  const { institute } = useSite()
  const { dateParts } = useFormatters()
  const splashGone = useSplashGone()
  const { day, month } = dateParts(event.date)
  const days = daysUntil(event.date)
  const weekday = new Intl.DateTimeFormat(institute.locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(event.date))
  const longDate = new Intl.DateTimeFormat(institute.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(event.date),
  )
  const kicker = [event.category ?? 'College Event', event.department && `Department of ${event.department}`]
    .filter(Boolean)
    .join(' · ')

  const facts: { icon: IconType; text: string }[] = [
    ...(event.time ? [{ icon: FiClock, text: event.time }] : []),
    { icon: FiMapPin, text: event.location },
    { icon: FiCalendar, text: days < 0 ? 'Completed' : (countdown(days) ?? '') },
  ]

  return (
    <section className="relative isolate overflow-hidden rounded-2xl bg-heading shadow-[0_30px_60px_-28px_rgb(30_14_80/0.6)]">
      <motion.img
        src={event.gallery?.[0] ?? event.imageUrl}
        alt=""
        initial={{ scale: 1.1 }}
        animate={splashGone ? { scale: 1 } : undefined}
        transition={{ duration: 1.6, ease: easeSmooth }}
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />

      <div className="flex min-h-72 items-end justify-between gap-8 p-4 sm:p-6 lg:min-h-80 lg:p-8">
        {/* The text on a small, lightly tinted panel; the rest of the photo stays clear. */}
        <div className="max-w-2xl min-w-0 rounded-xl bg-heading/40 p-5 text-white backdrop-blur-sm sm:p-6">
          <h1>
            <BlurFade inView={false}>
              <span className="block text-xs font-semibold tracking-wider text-violet-100 uppercase sm:text-sm">{kicker}</span>
            </BlurFade>
            <span className="mt-1.5 block text-2xl leading-tight font-bold tracking-tight text-balance text-white sm:text-3xl">
              <TextReveal text={event.title} inView={false} delay={0.1} />
            </span>
          </h1>

          <BlurFade inView={false} delay={0.25}>
            <ul className="mt-4 flex flex-wrap gap-2">
              {facts.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-white/90 ring-1 ring-white/20 sm:text-sm">
                  <Icon aria-hidden className="shrink-0 text-violet-100" />
                  {text}
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
              <div className="flex items-center gap-3.5">
                {/* The tear-off calendar, as on the event cards. */}
                <time
                  dateTime={event.date}
                  className="relative flex w-14 shrink-0 flex-col rounded-lg bg-white text-center leading-none shadow-lg"
                >
                  <span aria-hidden className="absolute -top-1 left-3 h-2.5 w-[3px] rounded-full bg-heading" />
                  <span aria-hidden className="absolute -top-1 right-3 h-2.5 w-[3px] rounded-full bg-heading" />
                  <span className="rounded-t-lg bg-linear-to-r from-primary to-secondary pt-1.5 pb-1 text-[0.6rem] font-bold tracking-wider text-white uppercase">
                    {month}
                  </span>
                  <span className="py-1.5 text-xl font-extrabold text-heading">{day}</span>
                </time>
                <div>
                  <p className="font-semibold text-white">{weekday}</p>
                  <p className="text-sm text-white/80">{longDate}</p>
                </div>
              </div>
              {event.documentUrl && (
                <ButtonLink href={event.documentUrl} target="_blank" rel="noopener noreferrer" size="sm">
                  <FiFileText aria-hidden />
                  View Brochure
                  <FiArrowUpRight aria-hidden />
                </ButtonLink>
              )}
            </div>
          </BlurFade>
        </div>

        {/* The poster, framed and tipped slightly; straightens on hover. Opens full size in a new tab. */}
        <motion.a
          href={event.imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View the event poster full size (opens in a new tab)"
          initial={{ opacity: 0, y: 30, rotate: 0 }}
          animate={splashGone ? { opacity: 1, y: 0, rotate: 3 } : undefined}
          whileHover={{ rotate: 0, scale: 1.02 }}
          transition={{ duration: 0.9, delay: 0.3, ease: easeSmooth }}
          className="mr-2 hidden w-44 shrink-0 self-center rounded-lg bg-white p-1.5 shadow-2xl lg:block xl:w-48"
        >
          <img src={event.imageUrl} alt="" className="aspect-3/4 w-full rounded-md bg-surface object-cover object-top" />
        </motion.a>
      </div>
    </section>
  )
}
