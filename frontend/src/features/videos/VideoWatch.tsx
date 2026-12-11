import { useState } from 'react'
import { FiArrowLeft, FiCalendar, FiExternalLink, FiMaximize, FiMinimize } from 'react-icons/fi'
import { AppLink, Button } from '@/components/ui'
import { useFormatters } from '@/hooks'
import { cn } from '@/lib'
import type { Video } from '@/types/video'
import { LiveBadge, VideoCard } from './VideoCard'
import { embedUrl, thumbnailOf, watchUrl } from './videoUrls'

/** How many videos "Up next" shows at first, and how many more each "See more" adds. */
const UP_NEXT_STEP = 5

/**
 * One video played in the site, as on YouTube: the player (YouTube's own, so full screen, quality and captions all
 * work), the title and details under it, and "Up next" beside it. On large screens "Up next" is as tall as the player
 * column and scrolls on its own, so the page does not. "Theatre" makes the player the full width of the page with the
 * list below.
 */
export function VideoWatch({ video, others }: { video: Video; others: Video[] }) {
  const { date } = useFormatters()
  const [theatre, setTheatre] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [shown, setShown] = useState(UP_NEXT_STEP)

  return (
    <div>
      <AppLink href="/videos" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-body transition-colors hover:text-primary">
        <FiArrowLeft aria-hidden />
        All videos
      </AppLink>
      <AppLink
        href="/events"
        className="mb-5 ml-5 inline-flex items-center gap-1.5 text-sm font-medium text-body transition-colors hover:text-primary"
      >
        <FiCalendar aria-hidden />
        Back to all events
      </AppLink>

      <div className={cn('grid gap-8', !theatre && 'lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem]')}>
        <div className="min-w-0">
          <div className="aspect-video overflow-hidden rounded-2xl bg-black shadow-[0_24px_50px_-28px_rgb(15_23_42/0.6)]">
            {/* key: a new video starts a new player. */}
            <iframe
              key={video.id}
              src={embedUrl(video)}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              // The poster shows while the player loads.
              style={{ backgroundImage: `url(${thumbnailOf(video)})`, backgroundSize: 'cover' }}
              className="h-full w-full border-0"
            />
          </div>

          <h2 className="mt-5 text-xl leading-snug sm:text-2xl">{video.title}</h2>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              {video.isLive && <LiveBadge />}
              <span className="flex items-center gap-1.5">
                <FiCalendar aria-hidden className="text-primary" />
                {date(video.date)}
              </span>
              {video.category && <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-heading">{video.category}</span>}
            </p>
            <div className="flex flex-wrap gap-2 text-sm font-semibold">
              <button
                type="button"
                aria-pressed={theatre}
                onClick={() => setTheatre((on) => !on)}
                className="hidden items-center gap-1.5 rounded-full border border-line px-4 py-2 text-heading transition-colors hover:border-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:inline-flex"
              >
                {theatre ? <FiMinimize aria-hidden /> : <FiMaximize aria-hidden />}
                {theatre ? 'Default view' : 'Theatre'}
              </button>
              <a
                href={watchUrl(video)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-white transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
              >
                Watch on YouTube
                <FiExternalLink aria-hidden />
              </a>
            </div>
          </div>

          {(video.description || video.eventId) && (
            <div className="mt-5 rounded-2xl bg-surface p-4 text-sm">
              {video.description && (
                <p className={cn('leading-relaxed', !expanded && 'line-clamp-2')}>{video.description}</p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1">
                {video.description && video.description.length > 120 && (
                  <button
                    type="button"
                    onClick={() => setExpanded((on) => !on)}
                    className="font-semibold text-heading hover:text-primary"
                  >
                    {expanded ? 'Show less' : '...more'}
                  </button>
                )}
                {video.eventId && (
                  <AppLink href={`/events/${video.eventId}`} className="font-semibold text-primary hover:underline">
                    About this event
                  </AppLink>
                )}
              </div>
            </div>
          )}
        </div>

        {others.length > 0 && (
          // Beside the player (large screens, default view) the list is exactly as tall as the player column and only
          // the list scrolls, under its heading; the page does not grow with it. Below the player (phones, theatre)
          // it is part of the page.
          <div className={cn(!theatre && 'lg:relative')}>
            <aside
              aria-label="Up next"
              className={cn(theatre ? 'border-t border-line pt-8' : 'lg:absolute lg:inset-0 lg:flex lg:flex-col')}
            >
              <h3 className="text-base font-semibold">Up next</h3>
              {/* The padding keeps the cards' focus outline inside the scroll area. */}
              <div
                className={cn(
                  !theatre &&
                    'scrollbar-slim lg:-mx-1 lg:mt-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:p-1 lg:pr-3',
                )}
              >
                <ul
                  className={cn(
                    'mt-4 grid gap-3',
                    theatre ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 lg:mt-0 lg:grid-cols-1',
                  )}
                >
                  {others.slice(0, shown).map((other) => (
                    <li key={other.id}>
                      <VideoCard video={other} compact />
                    </li>
                  ))}
                </ul>
                {others.length > shown && (
                  <Button variant="outline" size="sm" onClick={() => setShown((count) => count + UP_NEXT_STEP)} className="mt-5 w-full">
                    See more
                  </Button>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}
