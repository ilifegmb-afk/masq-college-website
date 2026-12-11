import { FiArrowUpRight, FiCalendar, FiMapPin } from 'react-icons/fi'
import { AppLink, ArrowLink, BlurFade, PanelHeading } from '@/components/ui'
import { useAsync, useFormatters } from '@/hooks'
import { countdown, daysUntil } from '@/lib'
import { getEvents } from '@/services/homeService'
import type { EventItem } from '@/types/home'

/** Links to other websites (e.g. an event's PDF brochure) open in a new tab. */
const newTab = (href: string) => (/^https?:/.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})

/**
 * The other events beside an event's description: the next one as a large photo card, then the rest as a feed of
 * compact rows (a thumbnail with its date, the kind of event, title and venue) that scrolls on its own, and a link to
 * the Events page. Upcoming events come first, the soonest at the top, then past ones, the latest first.
 */
export function OtherEvents({ currentId }: { currentId: string }) {
  const { data, loading } = useAsync(getEvents, { cacheKey: 'events' })

  const events = (data?.items ?? [])
    .filter((event) => event.id !== currentId)
    .map((event) => ({ event, days: daysUntil(event.date) }))
    .sort((a, b) => Number(a.days < 0) - Number(b.days < 0) || Math.abs(a.days) - Math.abs(b.days))
    .map(({ event }) => event)
  const [first, ...rest] = events

  return (
    <div>
      <PanelHeading title="Other Events" />

      {!first ? (
        <p>{loading ? 'Loading...' : 'No other events right now.'}</p>
      ) : (
        <>
          <FeaturedEvent event={first} />

          {rest.length > 0 && (
            <ul className="mt-3 max-h-[26rem] divide-y divide-line overflow-y-auto pr-1 scrollbar-slim">
              {rest.map((event, index) => (
                <li key={event.id} className="py-1.5">
                  <BlurFade delay={Math.min(index, 4) * 0.08}>
                    <EventRow event={event} />
                  </BlurFade>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 border-t border-line pt-4">
            <ArrowLink href="/events">All events</ArrowLink>
          </div>
        </>
      )}
    </div>
  )
}

/** The next event: its photo with how soon it is at the top and the title and date on a see-through panel below. */
function FeaturedEvent({ event }: { event: EventItem }) {
  const { date } = useFormatters()
  const days = daysUntil(event.date)

  return (
    <AppLink
      href={event.href}
      {...newTab(event.href)}
      className="group relative isolate block aspect-4/3 overflow-hidden rounded-2xl bg-surface shadow-[0_18px_36px_-20px_rgb(47_87_239/0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <img
        src={event.imageUrl}
        alt=""
        loading="lazy"
        className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 ease-smooth motion-safe:group-hover:scale-110"
      />
      <span className="absolute top-3 left-3 rounded-full bg-linear-to-r from-primary to-secondary px-3 py-1 text-[0.7rem] font-semibold text-white shadow-md">
        {event.isLive ? 'Live now' : days < 0 ? 'Completed' : countdown(days)}
      </span>
      <div className="absolute inset-x-3 bottom-3 flex items-end gap-3 rounded-xl bg-black/45 p-3.5 text-white backdrop-blur-sm">
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-base leading-snug text-white">{event.title}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-white/85">
            <FiCalendar aria-hidden className="shrink-0" />
            <time dateTime={event.date}>{date(event.date)}</time>
          </p>
        </div>
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-primary transition-transform duration-300 motion-safe:group-hover:rotate-45"
        >
          <FiArrowUpRight />
        </span>
      </div>
    </AppLink>
  )
}

/** One event in the feed. On hover the row is tinted, the photo zooms and an arrow slides in. */
function EventRow({ event }: { event: EventItem }) {
  const { dateParts } = useFormatters()
  const { day, month } = dateParts(event.date)

  return (
    <AppLink
      href={event.href}
      {...newTab(event.href)}
      className="group flex items-center gap-3.5 rounded-xl p-2 transition-colors duration-300 hover:bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
    >
      <span className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-surface">
        <img
          src={event.imageUrl}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-smooth motion-safe:group-hover:scale-110"
        />
        <time
          dateTime={event.date}
          className="absolute bottom-1 left-1 rounded-md bg-white px-1.5 py-1 text-center leading-none shadow-md"
        >
          <span className="block text-sm font-extrabold text-heading">{day}</span>
          <span className="block text-[0.55rem] font-bold tracking-wider text-primary uppercase">{month}</span>
        </time>
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[0.65rem] font-semibold tracking-[0.12em] text-secondary uppercase">
          {event.category ?? 'College Event'}
        </span>
        <span className="mt-0.5 line-clamp-2 text-sm leading-snug font-semibold text-heading transition-colors group-hover:text-primary">
          {event.title}
        </span>
        <span className="mt-1 flex items-center gap-1.5 text-xs text-body">
          <FiMapPin aria-hidden className="shrink-0 text-primary" />
          <span className="truncate">{event.location}</span>
        </span>
      </span>

      <FiArrowUpRight
        aria-hidden
        className="shrink-0 -translate-x-1 text-primary opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100"
      />
    </AppLink>
  )
}
