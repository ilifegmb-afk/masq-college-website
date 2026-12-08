import type { IconType } from 'react-icons'
import { FiCalendar, FiClock, FiGrid, FiMapPin, FiUsers } from 'react-icons/fi'
import { PanelHeading } from '@/components/ui'
import { useFormatters } from '@/hooks'
import { chipColour, cn } from '@/lib'
import type { EventItem } from '@/types/home'

/** What the event is about, its tags, and the facts at a glance (date, time, venue, organiser). */
export function EventDescription({ event }: { event: EventItem }) {
  const { date } = useFormatters()
  const paragraphs = event.description?.split(/\n+/).filter((line) => line.trim()) ?? []

  const facts: { icon: IconType; label: string; value: string; dateTime?: string }[] = [
    { icon: FiCalendar, label: 'Date', value: date(event.date), dateTime: event.date },
    ...(event.time ? [{ icon: FiClock, label: 'Time', value: event.time }] : []),
    { icon: FiMapPin, label: 'Venue', value: event.location },
    { icon: FiUsers, label: 'Organised by', value: event.department ? `Department of ${event.department}` : 'The College' },
    ...(event.category ? [{ icon: FiGrid, label: 'Category', value: event.category }] : []),
  ]

  return (
    <div>
      <PanelHeading title="Event Description" />

      <div className="space-y-4">
        {paragraphs.length > 0 ? (
          paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
        ) : (
          <p>More details about this event will be added soon.</p>
        )}
      </div>

      {!!event.tags?.length && (
        <ul className="mt-6 flex flex-wrap gap-2 text-xs font-semibold">
          {event.tags.map((tag) => (
            <li key={tag} className={cn('rounded-sm px-3 py-1 ring-1 ring-inset', chipColour(tag))}>
              {tag}
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-10 text-lg">Event Details</h3>
      <dl className="mt-2 grid gap-x-10 sm:grid-cols-2">
        {facts.map(({ icon: Icon, label, value, dateTime }) => (
          <div key={label} className="flex items-start gap-3.5 border-b border-line py-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/8 text-primary">
              <Icon aria-hidden />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-semibold tracking-wider text-body/70 uppercase">{label}</dt>
              <dd className="mt-0.5 font-medium text-heading">{dateTime ? <time dateTime={dateTime}>{value}</time> : value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  )
}
