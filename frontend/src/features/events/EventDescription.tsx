import { DetailSections } from '@/components/detail'
import type { EventItem } from '@/types/home'

/**
 * The text of an event's page, with no image (the photo is in the banner): what the event is about, who can take part
 * (eligibility), the highlights as bullets, and its tags.
 */
export function EventDescription({ event }: { event: EventItem }) {
  const paragraphs = event.description?.split(/\n+/).filter((line) => line.trim()) ?? []

  return (
    <DetailSections
      sections={[
        {
          title: 'Event Description',
          paragraphs: paragraphs.length > 0 ? paragraphs : ['More details about this event will be added soon.'],
        },
        { title: 'Eligibility', points: event.eligibility },
        { title: 'Highlights', points: event.highlights },
      ]}
      tags={event.tags}
    />
  )
}
