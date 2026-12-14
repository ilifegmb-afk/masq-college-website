import { FiCalendar } from 'react-icons/fi'
import { DetailFeed } from '@/components/detail'
import type { DetailFeedItem } from '@/components/detail'
import { useAsync, useFormatters } from '@/hooks'
import { countdown, daysUntil } from '@/lib'
import { getEvents } from '@/services/homeService'

/**
 * The other events beside an event's description (see DetailFeed): the next one as a large photo card, then the rest
 * as compact rows with their date, and a link to the Events page. Upcoming events come first, the soonest at the top,
 * then past ones, the latest first.
 */
export function OtherEvents({ currentId }: { currentId: string }) {
  const { data, loading } = useAsync(getEvents, { cacheKey: 'events' })
  const { date, dateParts } = useFormatters()

  const items: DetailFeedItem[] = (data?.items ?? [])
    .filter((event) => event.id !== currentId)
    .map((event) => ({ event, days: daysUntil(event.date) }))
    .sort((a, b) => Number(a.days < 0) - Number(b.days < 0) || Math.abs(a.days) - Math.abs(b.days))
    .map(({ event, days }) => ({
      id: event.id,
      href: event.href,
      imageUrl: event.imageUrl,
      title: event.title,
      badge: (event.isLive ? 'Live now' : days < 0 ? 'Completed' : countdown(days)) ?? undefined,
      detail: { icon: FiCalendar, text: <time dateTime={event.date}>{date(event.date)}</time> },
      kicker: event.category ?? 'College Event',
      place: event.location,
      stamp: { dateTime: event.date, ...dateParts(event.date) },
    }))

  return (
    <DetailFeed
      title="Other Events"
      items={items}
      loading={loading}
      emptyText="No other events right now."
      all={{ href: '/events', label: 'All events' }}
    />
  )
}
