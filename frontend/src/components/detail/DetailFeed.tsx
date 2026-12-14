import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'
import { FiArrowUpRight, FiMapPin } from 'react-icons/fi'
import { AppLink, ArrowLink, BlurFade, PanelHeading } from '@/components/ui'
import { cn } from '@/lib'

/** One item in the side feed of a detail page: another event, another chapter... */
export interface DetailFeedItem {
  id: string
  href: string
  imageUrl: string
  title: string
  /** The chip on the large card's photo, e.g. "In 5 days" or "Since 2012". */
  badge?: string
  /** The line under the title on the large card, e.g. the date. */
  detail?: { icon: IconType; text: ReactNode }
  /** The small line above the title in the list, e.g. "Workshop". */
  kicker?: string
  /** The place under the title in the list, e.g. the venue. */
  place?: string
  /** The day and month on the list thumbnail, for dated items. */
  stamp?: { dateTime: string; day: string; month: string }
}

interface DetailFeedProps {
  title: string
  /** In order: the first is shown as a large photo card, the rest as a list. */
  items: DetailFeedItem[]
  loading?: boolean
  /** Shown when there is nothing else, e.g. "No other events right now." */
  emptyText: string
  /** The link under the feed to the whole list, e.g. "All events". */
  all: { href: string; label: string }
}

/** How many rows of the list phones and tablets show; the rest are behind the link to the whole list. */
const ROWS_ON_SMALL_SCREENS = 4

/** Links to other websites (e.g. an event's PDF brochure) open in a new tab. */
const newTab = (href: string) => (/^https?:/.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})

/**
 * The side column of a single item's page: the first other item as a large photo card, then the rest as compact rows
 * (a thumbnail, a small line, the title and a place) and a link to the whole list. On desktop the rows scroll in their
 * own box; on phones and tablets only the first few are shown, so no inner box catches the page's scrolling.
 */
export function DetailFeed({ title, items, loading = false, emptyText, all }: DetailFeedProps) {
  const [first, ...rest] = items

  return (
    <div>
      <PanelHeading title={title} />

      {!first ? (
        <p>{loading ? 'Loading...' : emptyText}</p>
      ) : (
        <>
          <FeaturedItem item={first} />

          {rest.length > 0 && (
            <ul className="mt-3 divide-y divide-line pr-1 lg:max-h-[26rem] lg:overflow-y-auto lg:scrollbar-slim">
              {rest.map((item, index) => (
                <li key={item.id} className={cn('py-1.5', index >= ROWS_ON_SMALL_SCREENS && 'max-lg:hidden')}>
                  <BlurFade delay={Math.min(index, 4) * 0.08}>
                    <FeedRow item={item} />
                  </BlurFade>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 border-t border-line pt-4">
            <ArrowLink href={all.href}>{all.label}</ArrowLink>
          </div>
        </>
      )}
    </div>
  )
}

/** The first item: its photo with the badge at the top and the title and detail on a see-through panel below. */
function FeaturedItem({ item }: { item: DetailFeedItem }) {
  const Icon = item.detail?.icon

  return (
    <AppLink
      href={item.href}
      {...newTab(item.href)}
      className="group relative isolate block aspect-4/3 overflow-hidden rounded-2xl bg-surface shadow-[0_18px_36px_-20px_rgb(47_87_239/0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <img
        src={item.imageUrl}
        alt=""
        loading="lazy"
        className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 ease-smooth motion-safe:group-hover:scale-110"
      />
      {item.badge && (
        <span className="absolute top-3 left-3 rounded-full bg-linear-to-r from-primary to-secondary px-3 py-1 text-[0.7rem] font-semibold text-white shadow-md">
          {item.badge}
        </span>
      )}
      <div className="absolute inset-x-3 bottom-3 flex items-end gap-3 rounded-xl bg-black/45 p-3.5 text-white backdrop-blur-sm">
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-base leading-snug text-white">{item.title}</h3>
          {item.detail && Icon && (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-white/85">
              <Icon aria-hidden className="shrink-0" />
              {item.detail.text}
            </p>
          )}
        </div>
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-primary transition-transform duration-300 motion-safe:group-hover:rotate-45"
        >
          <FiArrowUpRight />
        </span>
      </div>
    </AppLink>
  )
}

/** One row of the list. On hover the row is tinted, the photo zooms and an arrow slides in. */
function FeedRow({ item }: { item: DetailFeedItem }) {
  return (
    <AppLink
      href={item.href}
      {...newTab(item.href)}
      className="group flex items-center gap-3.5 rounded-xl p-2 transition-colors duration-300 hover:bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
    >
      <span className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-surface">
        <img
          src={item.imageUrl}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-smooth motion-safe:group-hover:scale-110"
        />
        {item.stamp && (
          <time
            dateTime={item.stamp.dateTime}
            className="absolute bottom-1 left-1 rounded-md bg-white px-1.5 py-1 text-center leading-none shadow-md"
          >
            <span className="block text-sm font-extrabold text-heading">{item.stamp.day}</span>
            <span className="block text-[0.55rem] font-bold tracking-wider text-primary uppercase">{item.stamp.month}</span>
          </time>
        )}
      </span>

      <span className="min-w-0 flex-1">
        {item.kicker && (
          <span className="block text-[0.65rem] font-semibold tracking-[0.12em] text-secondary uppercase">{item.kicker}</span>
        )}
        <span className="mt-0.5 line-clamp-2 text-sm leading-snug font-semibold text-heading transition-colors group-hover:text-primary">
          {item.title}
        </span>
        {item.place && (
          <span className="mt-1 flex items-center gap-1.5 text-xs text-body">
            <FiMapPin aria-hidden className="shrink-0 text-primary" />
            <span className="truncate">{item.place}</span>
          </span>
        )}
      </span>

      <FiArrowUpRight
        aria-hidden
        className="shrink-0 -translate-x-1 text-primary opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100"
      />
    </AppLink>
  )
}
