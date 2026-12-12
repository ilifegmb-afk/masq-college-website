import { FiPlay } from 'react-icons/fi'
import { useSite } from '@/context/site-context'
import { cn } from '@/lib'
import { AppLink } from './AppLink'

/** Delays that make the three sound bars move out of step (as on the floating "Live now" card, LiveBadge). */
const BAR_DELAYS = ['0s', '0.35s', '0.7s']

const pill =
  'inline-flex items-center gap-2 rounded-full border bg-white py-1 pr-4 pl-1 text-sm font-semibold shadow-sm transition duration-300 ease-smooth hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0'

/**
 * Two links to the Videos page, as small white pills with a round tile at the start: "Live", with a red "on air" tile
 * whose sound bars move as on the floating "Live now" card, and "Videos", with a play button in the brand gradient.
 * Beside the home page's "Our Events" title and at the top left of the Events page's list. With reduced motion the bars
 * stand still.
 *
 * "Live" goes where the floating "Live now" card goes: straight to the live stream's own page, where it starts playing.
 * When nothing is live (no card), it opens the Videos page's list of live streams instead.
 */
export function WatchLinks({ className }: { className?: string }) {
  const { navigation } = useSite()
  const live = navigation.liveBadge

  return (
    <div role="group" aria-label="Watch" className={cn('flex flex-wrap items-center gap-2.5', className)}>
      <AppLink
        href={live?.href ?? '/videos?filter=live'}
        aria-label={live ? `Watch live: ${live.title}` : 'Live streams'}
        className={cn(pill, 'border-red-200 text-red-600 hover:border-red-400')}
      >
        <span className="grid size-7 place-items-center rounded-full bg-linear-to-br from-red-500 to-rose-600 shadow-sm shadow-red-600/30">
          <span aria-hidden className="flex h-3 items-center gap-[2px]">
            {BAR_DELAYS.map((delay) => (
              <span
                key={delay}
                style={{ animationDelay: delay }}
                className="h-full w-[2px] rounded-full bg-white motion-safe:animate-live-bar"
              />
            ))}
          </span>
        </span>
        Live
      </AppLink>

      <AppLink
        href="/videos?filter=videos"
        className={cn(pill, 'border-line text-heading hover:border-primary/40 hover:text-primary')}
      >
        <span className="grid size-7 place-items-center rounded-full bg-linear-to-br from-primary to-secondary text-white shadow-sm shadow-primary/30">
          <FiPlay aria-hidden className="ml-0.5 size-3 fill-current" />
        </span>
        Videos
      </AppLink>
    </div>
  )
}
