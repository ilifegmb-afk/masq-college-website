import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { AnimatePresence } from 'motion/react'
import { FiCalendar, FiExternalLink } from 'react-icons/fi'
import { useFormatters } from '@/hooks'
import { attachmentTypes, chipColour, cn } from '@/lib'
import type { Notice } from '@/types/common'
import { AppLink } from './AppLink'
import { NoticePreview } from './NoticePreview'

interface NoticeItemProps {
  notice: Notice
  /** Text of the badge shown on new notices. */
  newLabel: string
}

const rowClass = 'group flex gap-4 border-b border-line px-6 py-4 transition-colors hover:bg-surface/60'

/** How long the mouse must rest on a notice before its preview card opens. */
const PREVIEW_DELAY_MS = 1000

/**
 * One row of the announcements / noticeboard lists: calendar date and title. A notice with an image shows the image
 * where the calendar date would be, and the date as a line of text under the title. A notice's tag is a coloured chip
 * under the title.
 * The whole row is the link: a notice has one document, which opens in a new tab; without a document the row opens
 * the notice's own page, if it has one, and otherwise it is plain text.
 * Resting the mouse on a row for a second opens a preview card beside it (image, title, date, description).
 */
export function NoticeItem({ notice, newLabel }: NoticeItemProps) {
  const { date, dateParts } = useFormatters()
  const { day, month } = dateParts(notice.date)
  const document = notice.attachments?.[0]
  const isLink = Boolean(document || notice.href)

  // The preview card: a timer starts when the mouse arrives, and the card opens where the row is at that moment,
  // kept inside the visible part of the list it belongs to (the scrolling region of AutoScrollArea, if any).
  const [preview, setPreview] = useState<{ anchor: DOMRect; bounds: DOMRect } | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const closePreview = useCallback(() => {
    window.clearTimeout(timer.current)
    setPreview(null)
  }, [])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const previewHandlers = {
    // Mouse only: on touch screens there is no hover, and a tap opens the notice anyway.
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType !== 'mouse') return
      const row = event.currentTarget
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        const list = row.closest('[role="region"]') ?? row
        setPreview({ anchor: row.getBoundingClientRect(), bounds: list.getBoundingClientRect() })
      }, PREVIEW_DELAY_MS)
    },
    onPointerLeave: closePreview,
    onPointerDown: closePreview,
  }

  const content = (
    <>
      {notice.imageUrl ? (
        // Decorative: the title next to it says what the notice is about.
        <img
          src={notice.imageUrl}
          alt=""
          loading="lazy"
          className="h-14 w-14 shrink-0 rounded-xl bg-surface object-cover"
        />
      ) : (
        <time
          dateTime={notice.date}
          className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-primary/10 text-primary"
        >
          <span className="sr-only">{date(notice.date)}</span>
          <span aria-hidden className="text-xl font-bold leading-none">
            {day}
          </span>
          <span aria-hidden className="mt-1 text-[0.7rem] font-semibold uppercase leading-none">
            {month}
          </span>
        </time>
      )}

      <div className="min-w-0 flex-1">
        <h3
          className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-medium leading-snug ${isLink ? 'transition-colors group-hover:text-primary' : ''}`}
        >
          <span>{notice.title}</span>
          {document && (
            <>
              <span className="shrink-0 rounded bg-surface px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase leading-none text-body">
                {attachmentTypes[document.type].label}
              </span>
              <FiExternalLink aria-hidden className="shrink-0 text-sm text-body" />
            </>
          )}
          {notice.isNew && (
            <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[0.65rem] font-semibold uppercase leading-none tracking-wide text-white">
              {newLabel}
            </span>
          )}
        </h3>

        {(notice.imageUrl || notice.tag) && (
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            {notice.imageUrl && (
              <time dateTime={notice.date} className="flex items-center gap-1.5 text-xs font-medium text-primary">
                <FiCalendar aria-hidden className="shrink-0" />
                {date(notice.date)}
              </time>
            )}
            {/* The notice's tag as one coloured chip, like the tags on the event cards. */}
            {notice.tag && (
              <span
                className={cn(
                  'max-w-full truncate rounded-sm px-2.5 py-0.5 text-[0.68rem] font-semibold ring-1 ring-inset',
                  chipColour(notice.tag),
                )}
              >
                {notice.tag}
              </span>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {preview && (
          <NoticePreview
            anchor={preview.anchor}
            bounds={preview.bounds}
            title={notice.title}
            date={date(notice.date)}
            dateTime={notice.date}
            imageUrl={notice.imageUrl}
            description={notice.description}
            onClose={closePreview}
          />
        )}
      </AnimatePresence>
    </>
  )

  if (document) {
    return (
      <a href={document.url} target="_blank" rel="noopener noreferrer" className={rowClass} {...previewHandlers}>
        {content}
        <span className="sr-only">(opens the document in a new tab)</span>
      </a>
    )
  }
  if (notice.href) {
    return (
      <AppLink href={notice.href} className={rowClass} {...previewHandlers}>
        {content}
      </AppLink>
    )
  }
  return <div className={rowClass} {...previewHandlers}>{content}</div>
}
