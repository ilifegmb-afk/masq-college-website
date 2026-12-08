import { FiLayers } from 'react-icons/fi'
import { ArrowLink, AttachmentList } from '@/components/ui'
import { useFormatters } from '@/hooks'
import { chipColour, cn } from '@/lib'
import type { Notice } from '@/types/common'

interface AnnouncementRowProps {
  notice: Notice
  /** Text of the badge shown on new announcements. */
  newLabel: string
  /** Shades the row for a moment, when the address names it (/announcements/:id). */
  highlighted?: boolean
}

/**
 * One announcement in full, as an open row (no card): a calendar date with the year, then the tag, department and
 * "new" badge, the title, the whole description, its files to download and, when it has another page (e.g. a news
 * story), a link to it. Its photo, if any, sits on the right (under the text on phones).
 */
export function AnnouncementRow({ notice, newLabel, highlighted = false }: AnnouncementRowProps) {
  const { date, dateParts } = useFormatters()
  const { day, month } = dateParts(notice.date)
  // Its own page is this one (/announcements/:id), so only a page elsewhere gets a link.
  const more = notice.href && !notice.href.startsWith('/announcements') ? notice.href : undefined

  const photo = (className: string) =>
    notice.imageUrl && (
      <div className={cn('overflow-hidden rounded-lg bg-surface', className)}>
        <img
          src={notice.imageUrl}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-105"
        />
      </div>
    )

  return (
    <article
      id={`announcement-${notice.id}`}
      className={cn(
        'group flex scroll-mt-28 gap-4 rounded-lg px-2 py-6 transition-colors duration-1000 sm:gap-6 sm:px-4',
        highlighted && 'bg-primary/6',
      )}
    >
      <time
        dateTime={notice.date}
        className="flex w-16 shrink-0 flex-col items-center self-start rounded-xl bg-primary/10 py-2.5 text-primary"
      >
        <span className="sr-only">{date(notice.date)}</span>
        <span aria-hidden className="text-2xl leading-none font-bold">
          {day}
        </span>
        <span aria-hidden className="mt-1 text-[0.7rem] leading-none font-semibold uppercase">
          {month}
        </span>
        <span aria-hidden className="mt-1 text-[0.65rem] leading-none font-medium text-primary/70">
          {notice.date.slice(0, 4)}
        </span>
      </time>

      <div className="min-w-0 flex-1">
        {(notice.tag || notice.department || notice.isNew) && (
          <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {notice.tag && (
              <span className={cn('rounded-sm px-2.5 py-0.5 text-[0.68rem] font-semibold ring-1 ring-inset', chipColour(notice.tag))}>
                {notice.tag}
              </span>
            )}
            {notice.department && (
              <span className="flex items-center gap-1.5 text-xs font-medium text-body">
                <FiLayers aria-hidden className="shrink-0 text-primary" />
                {notice.department}
              </span>
            )}
            {notice.isNew && (
              <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[0.65rem] leading-none font-semibold tracking-wide text-white uppercase">
                {newLabel}
              </span>
            )}
          </div>
        )}

        <h3 className="text-lg leading-snug font-semibold text-heading">{notice.title}</h3>
        {notice.description && <p className="mt-2 max-w-3xl text-sm leading-relaxed">{notice.description}</p>}

        {photo('mt-4 aspect-video sm:hidden')}

        {!!notice.attachments?.length && (
          <div className="mt-4">
            <AttachmentList attachments={notice.attachments} />
          </div>
        )}
        {more && (
          <ArrowLink href={more} className="mt-4">
            Read more
          </ArrowLink>
        )}
      </div>

      {photo('hidden aspect-4/3 w-48 shrink-0 self-start sm:block')}
    </article>
  )
}
