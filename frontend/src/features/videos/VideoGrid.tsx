import { useState } from 'react'
import type { IconType } from 'react-icons'
import { FiArrowLeft, FiGrid, FiPlay, FiRadio, FiSearch, FiTag, FiX } from 'react-icons/fi'
import { AppLink, BlurFade } from '@/components/ui'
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
 * number of videos; a row of pills above the grid on small screens), a search box, and the videos as a grid of
 * posters with the live streams first. A button at the top goes back to all the events.
 */
export function VideoGrid({ videos, initialFilter = 'all' }: { videos: Video[]; initialFilter?: VideoFilter }) {
  const [filter, setFilter] = useState<VideoFilter>(initialFilter)
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')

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

  const itemClass = (active: boolean) =>
    cn(
      'flex shrink-0 items-center gap-3 rounded-full px-4 py-2 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:w-full lg:rounded-xl',
      active ? 'bg-heading font-semibold text-white lg:bg-surface lg:text-heading' : 'bg-surface text-heading hover:bg-line/60 lg:bg-transparent',
    )

  return (
    <div className="grid gap-6 lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-10">
      <aside aria-label="Video menu" className="lg:sticky lg:top-28 lg:self-start">
        <AppLink
          href="/events"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-heading transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <FiArrowLeft aria-hidden />
          Back to all events
        </AppLink>

        <nav aria-label="Show" className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:mt-6 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
          {mainItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={itemClass(filter === id)}
            >
              {id === 'live' ? (
                <span aria-hidden className="relative flex size-4 items-center justify-center">
                  <span className="absolute inline-flex size-2 rounded-full bg-red-500 opacity-75 motion-safe:animate-ping" />
                  <span className="relative inline-flex size-2 rounded-full bg-red-500" />
                </span>
              ) : (
                <Icon aria-hidden className="size-4" />
              )}
              <span>{label}</span>
              <span className="ml-auto text-xs opacity-60">{count(id)}</span>
            </button>
          ))}

          {categories.length > 0 && (
            <>
              <span aria-hidden className="mx-1 w-px shrink-0 self-stretch bg-line lg:mx-0 lg:my-3 lg:h-px lg:w-auto lg:self-auto" />
              <p className="hidden px-4 pb-1 text-xs font-semibold tracking-wider text-body uppercase lg:block">Categories</p>
              {categories.map(({ name, count: total }) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={category === name}
                  onClick={() => setCategory(category === name ? '' : name)}
                  className={itemClass(category === name)}
                >
                  <FiTag aria-hidden className="size-4" />
                  <span>{name}</span>
                  <span className="ml-auto text-xs opacity-60">{total}</span>
                </button>
              ))}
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
            className="peer h-11 w-full rounded-full border border-line bg-white pr-4 pl-11 text-sm text-heading transition-colors placeholder:text-body/70 focus:border-primary focus:outline-none"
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
