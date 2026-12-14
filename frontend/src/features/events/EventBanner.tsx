import { FiArrowUpRight, FiCalendar, FiClock, FiFileText, FiMapPin } from 'react-icons/fi'
import { DetailBanner } from '@/components/detail'
import type { DetailFact } from '@/components/detail'
import { ButtonLink } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { useFormatters } from '@/hooks'
import { countdown, daysUntil } from '@/lib'
import type { EventItem } from '@/types/home'

/**
 * The banner at the top of an event's page (see DetailBanner): a photo from the event (its poster when it has no
 * photos), the kind of event and the department, the title, the time, venue and status as chips, a tear-off calendar
 * with the date and the brochure button, and the event's main image on the right.
 */
export function EventBanner({ event }: { event: EventItem }) {
  const { institute } = useSite()
  const { dateParts } = useFormatters()
  const { day, month } = dateParts(event.date)
  const days = daysUntil(event.date)
  const weekday = new Intl.DateTimeFormat(institute.locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(event.date))
  const longDate = new Intl.DateTimeFormat(institute.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(event.date),
  )
  const kicker = [event.category ?? 'College Event', event.department && `Department of ${event.department}`]
    .filter(Boolean)
    .join(' · ')

  const facts: DetailFact[] = [
    ...(event.time ? [{ icon: FiClock, text: event.time }] : []),
    { icon: FiMapPin, text: event.location },
    { icon: FiCalendar, text: event.isLive ? 'Live now' : days < 0 ? 'Completed' : (countdown(days) ?? '') },
  ]

  return (
    <DetailBanner
      backdrop={event.gallery?.[0] ?? event.imageUrl}
      kicker={kicker}
      title={event.title}
      facts={facts}
      picture={event.imageUrl}
      footer={
        <>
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
        </>
      }
    />
  )
}
