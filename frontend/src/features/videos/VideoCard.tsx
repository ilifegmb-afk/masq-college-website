import { FiPlay } from 'react-icons/fi'
import { AppLink } from '@/components/ui'
import { useFormatters } from '@/hooks'
import { cn } from '@/lib'
import type { Video } from '@/types/video'
import { thumbnailOf } from './videoUrls'

/** The red "Live" badge with a spreading broadcast light. */
export function LiveBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md bg-red-600 px-2 py-0.5 text-[0.65rem] font-bold tracking-wider text-white uppercase',
        className,
      )}
    >
      <span aria-hidden className="relative flex size-1.5">
        <span className="absolute inset-0 rounded-full bg-white opacity-75 motion-safe:animate-ping" />
        <span className="relative size-1.5 rounded-full bg-white" />
      </span>
      Live
    </span>
  )
}

interface VideoCardProps {
  video: Video
  active?: boolean
  /** A small card, as in YouTube's "Up next": a small poster with the title and date beside it. */
  compact?: boolean
}

/** One video as on YouTube: the poster with its length (or a Live badge) in the corner, then the title and the date. */
export function VideoCard({ video, active = false, compact = false }: VideoCardProps) {
  const { date } = useFormatters()

  return (
    <AppLink
      href={`/videos/${video.id}`}
      aria-current={active ? 'true' : undefined}
      className={cn(
        'group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary',
        compact ? 'flex gap-3' : 'block',
      )}
    >
      <div className={cn('relative aspect-video overflow-hidden bg-heading', compact ? 'w-40 shrink-0 rounded-lg' : 'rounded-xl')}>
        <img
          src={thumbnailOf(video)}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-smooth motion-safe:group-hover:scale-105"
        />
        <span className="absolute inset-0 grid place-items-center bg-black/0 opacity-0 transition duration-300 group-hover:bg-black/25 group-hover:opacity-100">
          <span
            className={cn(
              'grid place-items-center rounded-full bg-white text-heading shadow-lg',
              compact ? 'size-8 text-sm' : 'size-12 text-xl',
            )}
          >
            <FiPlay aria-hidden className="ml-0.5" />
          </span>
        </span>
        {video.isLive ? (
          <LiveBadge className={cn('absolute', compact ? 'bottom-1 left-1' : 'bottom-2 left-2')} />
        ) : (
          video.duration && (
            <span
              className={cn(
                'absolute rounded bg-black/75 px-1.5 py-0.5 font-semibold text-white',
                compact ? 'right-1 bottom-1 text-[0.65rem]' : 'right-2 bottom-2 text-xs',
              )}
            >
              {video.duration}
            </span>
          )
        )}
      </div>
      <div className="min-w-0">
        <h3
          className={cn(
            'line-clamp-2 leading-snug font-semibold text-heading transition-colors group-hover:text-primary',
            compact ? 'text-sm' : 'mt-3 text-[0.95rem]',
          )}
        >
          {video.title}
        </h3>
        <p className={cn('mt-1', compact ? 'text-xs' : 'text-sm')}>
          {[video.category, date(video.date)].filter(Boolean).join(' · ')}
        </p>
      </div>
    </AppLink>
  )
}
