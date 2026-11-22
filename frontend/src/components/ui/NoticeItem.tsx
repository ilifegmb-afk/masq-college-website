import { FiExternalLink } from 'react-icons/fi'
import { useFormatters } from '@/hooks'
import { attachmentTypes } from '@/lib'
import type { Notice } from '@/types/common'
import { AppLink } from './AppLink'

interface NoticeItemProps {
  notice: Notice
  /** Text of the badge shown on new notices. */
  newLabel: string
}

/**
 * One row of the announcements / noticeboard lists: calendar date and title. A notice has one document, and
 * its title opens it in a new tab; without a document the title opens the notice's own page, if it has one.
 */
export function NoticeItem({ notice, newLabel }: NoticeItemProps) {
  const { date, dateParts } = useFormatters()
  const { day, month } = dateParts(notice.date)
  const document = notice.attachments?.[0]

  return (
    <div className="flex gap-4 border-b border-line px-6 py-4 transition-colors hover:bg-surface/60">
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

      <div className="min-w-0 flex-1">
        <h3 className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-medium leading-snug">
          <span>
            {document ? (
              <a
                href={document.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-baseline gap-1.5 transition-colors hover:text-primary"
              >
                {notice.title}
                <span className="shrink-0 rounded bg-surface px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase leading-none text-body">
                  {attachmentTypes[document.type].label}
                </span>
                <FiExternalLink aria-hidden className="shrink-0 self-center text-sm text-body" />
                <span className="sr-only">(opens the document in a new tab)</span>
              </a>
            ) : notice.href ? (
              <AppLink href={notice.href} className="transition-colors hover:text-primary">
                {notice.title}
              </AppLink>
            ) : (
              notice.title
            )}
          </span>
          {notice.isNew && (
            <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[0.65rem] font-semibold uppercase leading-none tracking-wide text-white">
              {newLabel}
            </span>
          )}
        </h3>

      </div>
    </div>
  )
}
