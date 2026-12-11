import { FiCalendar, FiLink } from 'react-icons/fi'
import { useFormatters } from '@/hooks'
import { attachmentTypes, cn } from '@/lib'
import type { Notice } from '@/types/common'
import { linkOfNotice } from './announcementFilters'

interface AnnouncementCardProps {
  notice: Notice
  /** Shades the card for a moment, when the address names it (/announcements/:id). */
  highlighted?: boolean
  /** Opens the popup with every detail of the announcement (see AnnouncementModal). */
  onOpen: () => void
}

/**
 * One announcement as a small card: the date, the title, and at the top right a small chip saying what it has attached
 * (PDF, DOC, ... or Link). A click opens the popup with every detail, where the document and the link open.
 */
export function AnnouncementCard({ notice, highlighted = false, onOpen }: AnnouncementCardProps) {
  const { date } = useFormatters()
  const document = notice.attachments?.[0]
  const link = linkOfNotice(notice)

  return (
    <button
      type="button"
      id={`announcement-${notice.id}`}
      onClick={onOpen}
      aria-haspopup="dialog"
      className={cn(
        'group block h-full w-full cursor-pointer scroll-mt-28 rounded-xl border bg-white p-4 text-left transition-all duration-300',
        'hover:border-primary/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        highlighted ? 'border-primary shadow-lg ring-4 ring-primary/15' : 'border-line',
      )}
    >
      <span className="flex items-start justify-between gap-3">
        <time dateTime={notice.date} className="flex items-center gap-1.5 text-xs font-medium text-primary">
          <FiCalendar aria-hidden className="shrink-0" />
          {date(notice.date)}
        </time>
        {document ? (
          <span
            className={cn(
              'shrink-0 rounded px-1.5 py-0.5 text-[0.6rem] leading-none font-semibold tracking-wide uppercase',
              attachmentTypes[document.type].className,
            )}
          >
            {attachmentTypes[document.type].label}
          </span>
        ) : (
          link && (
            <span className="flex shrink-0 items-center gap-1 rounded bg-primary/8 px-1.5 py-0.5 text-[0.6rem] leading-none font-semibold tracking-wide text-primary uppercase">
              <FiLink aria-hidden />
              Link
            </span>
          )
        )}
      </span>
      {/* Plain text, not a heading: a heading cannot sit inside a button. */}
      <span className="mt-2.5 line-clamp-3 block text-sm leading-snug font-semibold text-heading transition-colors group-hover:text-primary">
        {notice.title}
      </span>
    </button>
  )
}
