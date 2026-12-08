import { FiCheckCircle } from 'react-icons/fi'
import { PanelHeading } from '@/components/ui'
import type { EventItem } from '@/types/home'

/** Who can take part, one point per line. */
export function EventEligibility({ event }: { event: EventItem }) {
  const points = event.eligibility ?? []

  return (
    <div>
      <PanelHeading title="Eligibility" description="Who can take part in this event." />
      {points.length > 0 ? (
        <ul className="space-y-3">
          {points.map((point) => (
            <li key={point} className="flex gap-3">
              <FiCheckCircle aria-hidden className="mt-1 shrink-0 text-primary" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p>This event is open to all.</p>
      )}
    </div>
  )
}
