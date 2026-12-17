import { useRef, useState } from 'react'
import type { IconType } from 'react-icons'
import { FiArrowLeft, FiGrid, FiPlay, FiRadio, FiSearch, FiTag, FiX } from 'react-icons/fi'
import { AppLink, BlurFade, ScrollHint } from '@/components/ui'
import { useScrollHint } from '@/hooks'
import { cn } from '@/lib'
import type { Video } from '@/types/video'
import { VideoCard } from './VideoCard'

export type VideoFilter = 'all' | 'live' | 'videos'

const mainItems: { id: VideoFilter; label: string; icon: IconType }[] = [
  { id: 'all', label: 'All', icon: FiGrid },
  { id: 'live', label: 'Live', icon: FiRadio },
  { id: 'videos', label: 'Videos', icon: FiPlay },
]

/**
 * The Videos page's list, as on YouTube: a menu at the left (All, Live, Videos, then the categories, each with its
 * number of videos; on small screens a segmented bar for All, Live and Videos above a row of category chips that
 * swipes sideways), a search box, and the videos as a grid of
 * posters with the live streams first. A button at the top goes back to all the events.
 */
export function VideoGrid({ videos, initialFilter = 'all' }: { videos: Video[]; initialFilter?: VideoFilter }) {
  const [filter, setFilter] = useState<VideoFilter>(initialFilter)
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')
  const categoryRow = useRef<HTMLDivElement>(null)
  const categoryHint = useScrollHint(categoryRow)

  const term = query.trim().toLowerCase()
  const inFilter = (video: Video) => (filter === 'live' ? video.isLive : filter === 'videos' ? !video.isLive : true)
  const shown = videos
    .filter(inFilter)
    .filter((video) => !category || video.category === category)
    .filter((video) => !term || [video.title, video.description, video.category].some((text) => text?.toLowerCase().includes(term)))
    .sort((a, b) => Number(Boolean(b.isLive)) - Number(Boolean(a.isLive)) || b.date.localeCompare(a.date))

  const count = (id: VideoFilter) => videos.filter((video) => (id === 'live' ? video.isLive : id === 'videos' ? !video.isLive : true)).length
  const categories = [...new Set(videos.map((video) => video.category).filter((name): name is string => Boolean(name)))]
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ name, count: videos.filter((video) => video.category === name).length }))

  const reset = () => {
    setQuery('')
    setFilter('all')
    setCategory('')
  }

  const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
  // All, Live and Videos. Small screens: three equal parts of one segmented bar. Large screens: rows of the side menu.
  const mainClass = (active: boolean) =>
    cn(
      'flex items-center justify-center gap-1.5 rounded-full px-2 py-2 text-sm whitespace-nowrap transition-colors lg:w-full lg:justify-start lg:gap-3 lg:rounded-xl lg:px-4',
      focusRing,
      active
        ? 'bg-heading font-semibold text-white shadow-sm lg:bg-surface lg:text-heading lg:shadow-none'
        : 'text-heading hover:bg-white/70 lg:hover:bg-line/60',
    )
  // The categories. Small screens: small chips in a row of their own that swipes sideways. Large screens: rows of the
  // side menu.
  const categoryClass = (active: boolean) =>
    cn(
      'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs whitespace-nowrap transition-colors lg:w-full lg:gap-3 lg:rounded-xl lg:border-0 lg:px-4 lg:py-2 lg:text-sm',
      focusRing,
      active
        ? 'border-heading bg-heading font-semibold text-white lg:bg-surface lg:text-heading'
        : 'border-line bg-white text-heading hover:border-heading/40 lg:bg-transparent lg:hover:bg-line/60',
    )

  return (
    // grid-cols-1 (minmax(0, 1fr)) on small screens: without it the column grows to fit the whole row of pills, and
    // the page and every poster become as wide as that row instead of the screen.
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-10">
      <aside aria-label="Video menu" className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <AppLink
          href="/events"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-heading transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <FiArrowLeft aria-hidden />
          Back to all events
        </AppLink>

        <nav aria-label="Show" className="mt-4 lg:mt-6">
          <div className="grid grid-cols-3 gap-1 rounded-full bg-surface p-1 sm:max-w-sm lg:flex lg:max-w-none lg:flex-col lg:rounded-none lg:bg-transparent lg:p-0">
            {mainItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
                className={mainClass(filter === id)}
              >
                {id === 'live' ? (
                  <span aria-hidden className="relative flex size-4 shrink-0 items-center justify-center">
                    <span className="absolute inline-flex size-2 rounded-full bg-red-500 opacity-75 motion-safe:animate-ping" />
                    <span className="relative inline-flex size-2 rounded-full bg-red-500" />
                  </span>
                ) : (
                  <Icon aria-hidden className="size-4 shrink-0" />
                )}
                <span>{label}</span>
                <span className="text-xs opacity-60 lg:ml-auto">{count(id)}</span>
              </button>
            ))}
          </div>

          {categories.length > 0 && (
            <>
              <span aria-hidden className="hidden lg:my-3 lg:block lg:h-px lg:bg-line" />
              <p className="hidden px-4 pb-1 text-xs font-semibold tracking-wider text-body uppercase lg:block">Categories</p>
              {/* Small screens: edge to edge (out to the page's side padding), with no scrollbar; while chips are
                  hidden past an edge it fades out, and a swipe hint shows at the right end. */}
              <div className="relative -mx-4 mt-3 sm:-mx-6 lg:mx-0 lg:mt-0">
                <div
                  ref={categoryRow}
                  style={categoryHint.fade}
                  className="flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:px-6 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden"
                >
                  {categories.map(({ name, count: total }) => (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={category === name}
                      onClick={() => setCategory(category === name ? '' : name)}
                      className={categoryClass(category === name)}
                    >
                      <FiTag aria-hidden className="size-3.5 shrink-0 lg:size-4" />
                      <span>{name}</span>
                      <span className="opacity-60 lg:ml-auto lg:text-xs">{total}</span>
                    </button>
                  ))}
                </div>
                {/* pb-1 under the chips: centred on the chips rather than the row's box. */}
                <ScrollHint show={categoryHint.more} className="-mt-0.5 lg:hidden" />
              </div>
            </>
          )}
        </nav>
      </aside>

      <div className="min-w-0">
        <div className="relative sm:w-80">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search videos"
            aria-label="Search videos"
            // 16px text on phones: smaller text makes iPhones zoom in when the box is tapped.
            className="peer h-11 w-full rounded-full border border-line bg-white pr-4 pl-11 text-base text-heading sm:text-sm transition-colors placeholder:text-body/70 focus:border-primary focus:outline-none"
          />
          <FiSearch
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-body transition-colors peer-focus:text-primary"
          />
        </div>

        {shown.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-surface px-6 py-12 text-center">
            <p>{filter === 'live' && !term && !category ? 'Nothing is live right now. Please check back soon.' : 'No videos match.'}</p>
            {(term || filter !== 'all' || category) && (
              <button type="button" onClick={reset} className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                <FiX aria-hidden />
                Show all videos
              </button>
            )}
          </div>
        ) : (
          <ul className="mt-8 grid gap-x-5 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((video, index) => (
              <li key={video.id}>
                <BlurFade delay={(index % 3) * 0.06} offset={12}>
                  <VideoCard video={video} />
                </BlurFade>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
