import { motion } from 'motion/react'
import { FiArrowRight, FiCalendar, FiExternalLink, FiLayers, FiX } from 'react-icons/fi'
import { AttachmentList, ButtonLink, Modal } from '@/components/ui'
import { useFormatters } from '@/hooks'
import { chipColour, cn, modalItem } from '@/lib'
import type { Notice } from '@/types/common'
import { isExternalLink, linkOfNotice } from './announcementFilters'

interface AnnouncementModalProps {
  notice: Notice
  open: boolean
  onClose: () => void
  /** Text of the badge on new announcements. */
  newLabel: string
}

const TITLE_ID = 'announcement-modal-title'

/**
 * A large popup in the middle of the page with every detail of one announcement: its photo at the left (on top on
 * phones), then the date, tag, "new" badge, title, department, the whole description, its documents and its link.
 * The Announcements page opens it when a card or a notice is clicked, and the home noticeboard when an announcement or
 * a notice is clicked. A document from the backend downloads from here (see AttachmentList).
 */
export function AnnouncementModal({ notice, open, onClose, newLabel }: AnnouncementModalProps) {
  const { date } = useFormatters()
  const link = linkOfNotice(notice)
  const external = Boolean(link && isExternalLink(link))

  return (
    <Modal open={open} onClose={onClose} labelledBy={TITLE_ID} size="xl">
      <div className="relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white/95 text-lg text-heading shadow-sm transition-colors hover:border-primary hover:text-primary"
        >
          <FiX aria-hidden />
        </button>

        {/* Scrolls inside the popup when the details are taller than the screen. */}
        <div className={cn('grid max-h-[calc(100svh-2rem)] overflow-y-auto', notice.imageUrl && 'md:grid-cols-[2fr_3fr]')}>
          {notice.imageUrl && (
            <div className="relative aspect-video bg-surface md:aspect-auto md:min-h-80">
              <img src={notice.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
            </div>
          )}

          <div className="p-6 sm:p-8">
            <motion.div variants={modalItem} className="flex flex-wrap items-center gap-2 pr-10 text-xs">
              <time dateTime={notice.date} className="flex items-center gap-1.5 font-medium text-primary">
                <FiCalendar aria-hidden className="shrink-0" />
                {date(notice.date)}
              </time>
              {notice.tag && (
                <span className={cn('rounded-sm px-2 py-0.5 text-[0.65rem] font-semibold ring-1 ring-inset', chipColour(notice.tag))}>
                  {notice.tag}
                </span>
              )}
              {notice.isNew && (
                <span className="rounded-full bg-linear-to-r from-primary to-secondary px-2 py-0.5 text-[0.6rem] leading-none font-semibold tracking-wide text-white uppercase">
                  {newLabel}
                </span>
              )}
            </motion.div>

            <motion.h2 variants={modalItem} id={TITLE_ID} className="mt-3 text-xl leading-snug sm:text-2xl">
              {notice.title}
            </motion.h2>

            {notice.department && (
              <motion.p variants={modalItem} className="mt-2 flex items-center gap-1.5 text-sm font-medium">
                <FiLayers aria-hidden className="shrink-0 text-primary" />
                {notice.department}
              </motion.p>
            )}

            {notice.description && (
              <motion.p variants={modalItem} className="mt-4 leading-relaxed">
                {notice.description}
              </motion.p>
            )}

            {!!notice.attachments?.length && (
              <motion.div variants={modalItem} className="mt-6">
                <h3 className="mb-2 text-xs font-semibold tracking-wide text-heading uppercase">Documents</h3>
                <AttachmentList attachments={notice.attachments} />
              </motion.div>
            )}

            {link && (
              <motion.div variants={modalItem} className="mt-6">
                <ButtonLink
                  href={link}
                  size="sm"
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                >
                  Read more
                  {external ? <FiExternalLink aria-hidden /> : <FiArrowRight aria-hidden />}
                </ButtonLink>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  )
}
