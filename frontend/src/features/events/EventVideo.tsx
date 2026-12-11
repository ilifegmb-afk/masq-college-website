import { FiExternalLink, FiPlay } from 'react-icons/fi'
import type { EventItem } from '@/types/home'

/**
 * The event's stream or recording: its photo as a poster with a play button that opens the video in a new tab.
 * A live event says "Live now" with a red broadcast light; a past or upcoming one with a video says "Watch the video".
 * Renders nothing for an event without a video.
 */
export function EventVideo({ event }: { event: EventItem }) {
  if (!event.videoUrl) return null
  const live = Boolean(event.isLive)

  return (
    <a
      href={event.videoUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative isolate block aspect-video overflow-hidden rounded-2xl bg-heading shadow-[0_18px_36px_-20px_rgb(47_87_239/0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <img
        src={event.gallery?.[1] ?? event.imageUrl}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 -z-10 h-full w-full object-cover opacity-90 transition-transform duration-700 ease-smooth motion-safe:group-hover:scale-105"
      />
      <span className="absolute top-4 left-4 flex items-center gap-2 rounded-md bg-black/55 px-3 py-1 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-sm">
        {live && (
          <span aria-hidden className="relative flex size-2">
            <span className="absolute inset-0 rounded-full bg-red-500 opacity-75 motion-safe:animate-ping" />
            <span className="relative size-2 rounded-full bg-red-500" />
          </span>
        )}
        {live ? 'Live now' : 'Video'}
      </span>
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid size-20 place-items-center rounded-full bg-white text-3xl text-primary shadow-xl transition-transform group-hover:scale-110">
          <FiPlay aria-hidden className="ml-1" />
        </span>
      </span>
      <span className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-xl bg-black/45 px-4 py-3 text-white backdrop-blur-sm">
        <span className="text-sm font-semibold">{live ? 'Watch the live stream' : 'Watch the video'}</span>
        <FiExternalLink aria-hidden />
      </span>
    </a>
  )
}
