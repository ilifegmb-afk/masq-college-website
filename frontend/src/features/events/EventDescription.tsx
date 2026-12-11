import { PanelHeading } from '@/components/ui'
import { chipColour, cn } from '@/lib'
import type { EventItem } from '@/types/home'

/**
 * The text of an event's page, with no image (the photo is in the banner): what the event is about, who can take part
 * (eligibility), the highlights as bullets, and its tags.
 */
export function EventDescription({ event }: { event: EventItem }) {
  const paragraphs = event.description?.split(/\n+/).filter((line) => line.trim()) ?? []

  return (
    <div className="space-y-8">
      <section>
        <PanelHeading title="Event Description" />
        <div className="space-y-4">
          {paragraphs.length > 0 ? (
            paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
          ) : (
            <p>More details about this event will be added soon.</p>
          )}
        </div>
      </section>

      {!!event.eligibility?.length && (
        <section>
          <PanelHeading title="Eligibility" />
          <BulletList items={event.eligibility} />
        </section>
      )}

      {!!event.highlights?.length && (
        <section>
          <PanelHeading title="Highlights" />
          <BulletList items={event.highlights} />
        </section>
      )}

      {!!event.tags?.length && (
        <ul className="flex flex-wrap gap-2 text-xs font-semibold">
          {event.tags.map((tag) => (
            <li key={tag} className={cn('rounded-sm px-3 py-1 ring-1 ring-inset', chipColour(tag))}>
              {tag}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-primary">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}
