import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { FiCalendar } from 'react-icons/fi'
import { usePrefersReducedMotion } from '@/hooks'
import { easeSmooth } from '@/lib'

/** Size of the card in pixels (w-96 h-40). It is fixed, so the card's position can be worked out before it opens. */
const CARD_WIDTH = 384
const CARD_HEIGHT = 160
/** Gap between the notice row and the card. */
const GAP = 4
/** How far in from the row's right edge the card sits. */
const INSET = 16
/** Closest the card may come to the window's edges. */
const EDGE = 8

type Placement = 'below' | 'above'

interface NoticePreviewProps {
  /** Where the hovered notice row is on screen. */
  anchor: DOMRect
  /** The visible part of the notice list. The card stays inside it, so it never covers the rest of the page. */
  bounds: DOMRect
  title: string
  /** Already formatted for display. */
  date: string
  dateTime: string
  imageUrl?: string
  description?: string
  /** Called when the page scrolls, since the card is fixed to the window and would drift away from its row. */
  onClose: () => void
}

/** Where the card opens, and whether the visitor prefers reduced motion (then everything only fades). */
interface Opening {
  placement: Placement
  still: boolean
}

// The card grows out of the edge nearest the notice; its contents follow a moment later, one after another.
// Everything moves as whole `transform` strings, so the browser runs it on the graphics card (Motion's separate x / y
// / scale would run in JavaScript on every frame). MotionConfig's reduced-motion setting does not cover `transform`
// strings, so `still` is passed in through `custom`.
const card: Variants = {
  hidden: ({ placement, still }: Opening) => ({
    opacity: 0,
    transform: still ? 'none' : `translateY(${placement === 'below' ? -8 : 8}px) scale(0.95)`,
  }),
  shown: {
    opacity: 1,
    transform: 'translateY(0px) scale(1)',
    transition: { duration: 0.3, ease: easeSmooth, delayChildren: 0.06, staggerChildren: 0.04 },
  },
  exit: ({ still }: Opening) => ({
    opacity: 0,
    transform: still ? 'none' : 'translateY(0px) scale(0.97)',
    transition: { duration: 0.15 },
  }),
}

// `custom` on these is `still` (Motion does not pass the card's `custom` down to its children).
const part: Variants = {
  hidden: (still: boolean) => ({ opacity: 0, transform: still ? 'none' : 'translateY(6px)' }),
  shown: { opacity: 1, transform: 'translateY(0px)', transition: { duration: 0.25, ease: easeSmooth } },
}

const photo: Variants = {
  hidden: (still: boolean) => ({ transform: still ? 'scale(1)' : 'scale(1.12)' }),
  shown: { transform: 'scale(1)', transition: { duration: 0.6, ease: easeSmooth } },
}

/**
 * A small card over the notice list, just below the hovered notice (or above it, when that is where it fits), lined up
 * with the row's right side where it covers the least text. It shows the notice's image on the left and its date,
 * title and a short description on the right. NoticeItem shows it after the pointer has rested on the row for a moment.
 * It is drawn over the page (a portal), so the list's scrolling box does not clip it, and the pointer passes through it.
 */
export function NoticePreview({ anchor, bounds, title, date, dateTime, imageUrl, description, onClose }: NoticePreviewProps) {
  const still = usePrefersReducedMotion()

  useEffect(() => {
    window.addEventListener('scroll', onClose, { capture: true, passive: true })
    return () => window.removeEventListener('scroll', onClose, { capture: true })
  }, [onClose])

  // The part of the list that is both visible in its box and on screen.
  const areaTop = Math.max(bounds.top, EDGE)
  const areaBottom = Math.min(bounds.bottom, window.innerHeight - EDGE)

  // Below the row if it fits in the list, else above it; if neither fits, as close below the row as the list allows.
  let placement: Placement = 'below'
  let top = anchor.bottom + GAP
  if (top + CARD_HEIGHT > areaBottom) {
    if (anchor.top - GAP - CARD_HEIGHT >= areaTop) {
      placement = 'above'
      top = anchor.top - GAP - CARD_HEIGHT
    } else {
      top = Math.max(areaTop, areaBottom - CARD_HEIGHT)
    }
  }

  // Right-aligned inside the row; on a row narrower than the card, its left edge lines up with the row instead.
  const inRow = Math.max(anchor.left, anchor.right - INSET - CARD_WIDTH)
  const left = Math.max(EDGE, Math.min(inRow, window.innerWidth - EDGE - CARD_WIDTH))

  return createPortal(
    <motion.div
      role="tooltip"
      custom={{ placement, still } satisfies Opening}
      variants={card}
      initial="hidden"
      animate="shown"
      exit="exit"
      style={{ left, top, transformOrigin: `right ${placement === 'below' ? 'top' : 'bottom'}` }}
      className="pointer-events-none fixed z-[60] flex h-40 w-96 overflow-hidden rounded-2xl border border-line bg-white shadow-2xl shadow-heading/15"
    >
      {imageUrl && (
        <div className="w-32 shrink-0 overflow-hidden bg-surface">
          <motion.img variants={photo} custom={still} src={imageUrl} alt="" className="h-full w-full object-cover" />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col p-4">
        <motion.time
          variants={part} custom={still}
          dateTime={dateTime}
          className="flex items-center gap-1.5 text-xs font-medium text-primary"
        >
          <FiCalendar aria-hidden className="shrink-0" />
          {date}
        </motion.time>
        <motion.p variants={part} custom={still} className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-heading">
          {title}
        </motion.p>
        {description && (
          <motion.p variants={part} custom={still} className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-body">
            {description}
          </motion.p>
        )}
      </div>
    </motion.div>,
    document.body,
  )
}
