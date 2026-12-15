import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import type { PanInfo } from 'motion/react'
import { FiArrowLeft, FiArrowRight, FiBell, FiExternalLink, FiX } from 'react-icons/fi'
import { AppLink } from '@/components/ui'
import { usePrefersReducedMotion, useSplashGone } from '@/hooks'
import { cn, easeSmooth } from '@/lib'
import type { Announcement, AnnouncementPopupContent } from '@/types/announcement'

/*
 * The announcements as a slider of cards, after the testimonials slider of the FLST template ("My clients approve",
 * a Swiper "creative" effect): the current card in front, the previous and next cards behind it on either side,
 * shifted out by over a third of a card and a little smaller. They stand straight (FLST tips them; not wanted
 * here). It loops.
 */
const SIDE_SHIFT = 38 // % of a card's width
const SIDE_SCALE = 0.9
/** How far (px) or how fast (px/s) a card must be dragged to move on to the next one. */
const DRAG_DISTANCE = 70
const DRAG_SPEED = 450

/**
 * Whether the popup has been shown since the site was opened (or reloaded). Kept outside the component: MainLayout
 * shows it on the home page only, so each return to the home page (and to the layout itself, from the Alumni and
 * Admission pages, which have their own) builds it again, and it must not open a second time.
 */
let shownThisVisit = false

/** Where a card sits relative to the front one: 0 in front, -1 just before, +1 just after (wrapping round). */
function slot(index: number, front: number, count: number) {
  let offset = (index - front + count) % count
  if (offset > count / 2) offset -= count
  return offset
}

/**
 * The latest announcements, shown once per visit on the home page (MainLayout renders it there only), `delaySeconds`
 * after the page appears (once the loading screen has gone; moving between pages does not bring it back), as a
 * slider of cards over
 * a dimmed page. The front card moves on to the next by itself after `slideSeconds` (a bar along its bottom shows
 * the time left; it waits while the pointer is on the cards). Visitors can drag or swipe the front card, click a
 * card behind it, use the arrow buttons or the arrow keys. Each card has its own ✕; "Close all" above them (or Esc,
 * or a click on the dimmed page) closes every one, and the popup goes when the last card has gone.
 *
 * Only transform and opacity move, as whole `transform` strings, which the browser animates on the graphics card.
 */
export function AnnouncementPopup({ announcement }: { announcement: AnnouncementPopupContent }) {
  const { delaySeconds, slideSeconds } = announcement
  const [open, setOpen] = useState(false)
  const [dealt, setDealt] = useState(false)
  const [items, setItems] = useState<Announcement[]>(announcement.items)
  const [active, setActive] = useState(0)
  const [closingAll, setClosingAll] = useState(false)
  const [paused, setPaused] = useState(false)
  const still = usePrefersReducedMotion()
  const splashGone = useSplashGone()
  const closeAllRef = useRef<HTMLButtonElement>(null)
  const count = items.length
  const front = count > 0 ? active % count : 0

  // Appear once per visit, `delaySeconds` after the first page can be seen (the loading screen has gone; before that
  // the popup would open behind it), not again on later pages. The cards are dealt in during the first moment.
  useEffect(() => {
    if (!splashGone || shownThisVisit) return
    const show = window.setTimeout(() => {
      shownThisVisit = true
      setOpen(true)
    }, delaySeconds * 1000)
    const done = window.setTimeout(() => setDealt(true), delaySeconds * 1000 + 1200)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(done)
    }
  }, [delaySeconds, splashGone])

  // Move by `by` cards (negative: back), wrapping round. The count is added so `active` never goes below 0.
  const step = useCallback((by: number) => setActive((current) => current + by + count * 100), [count])

  // Close all: first mark the cards as leaving together, then, a frame later, remove them (a leaving card uses the
  // props it last had, so the mark must reach it first).
  const closeAll = useCallback(() => {
    setClosingAll(true)
    requestAnimationFrame(() => setItems([]))
  }, [])

  const closeOne = (id: string) => setItems((current) => current.filter((item) => item.id !== id))

  // While open: Esc closes all, the arrow keys move between cards, and keyboard focus starts on "Close all" (and goes
  // back where it was afterwards).
  useEffect(() => {
    if (!open) return
    const before = document.activeElement as HTMLElement | null
    const frame = requestAnimationFrame(() => closeAllRef.current?.focus({ preventScroll: true }))
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAll()
      else if (event.key === 'ArrowRight') step(1)
      else if (event.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKey)
      before?.focus?.({ preventScroll: true })
    }
  }, [open, closeAll, step])

  const onDragEnd = (_: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    setPaused(false)
    if (info.offset.x < -DRAG_DISTANCE || info.velocity.x < -DRAG_SPEED) step(1)
    else if (info.offset.x > DRAG_DISTANCE || info.velocity.x > DRAG_SPEED) step(-1)
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="announcements"
          role="dialog"
          aria-modal="true"
          aria-label="Announcements"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.3 } }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-4"
        >
          {/* The dimmed page; a click on it closes all. */}
          <div aria-hidden onClick={closeAll} className="absolute inset-0 bg-heading/65" />

          <div className="relative flex w-full max-w-3xl flex-col items-center">
            {/* Above the cards: how many there are, and Close all. Fades away when everything is closed. */}
            <motion.div
              initial={{ opacity: 0, transform: 'translateY(-12px)' }}
              animate={
                closingAll
                  ? { opacity: 0, transition: { duration: 0.3 } }
                  : { opacity: 1, transform: 'translateY(0px)', transition: { duration: 0.4, delay: 0.1, ease: easeSmooth } }
              }
              className="flex w-full max-w-md items-center justify-between gap-3"
            >
              <p className="flex items-center gap-2 text-sm font-semibold text-white">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-linear-to-r from-primary to-secondary">
                  <FiBell aria-hidden className="origin-top motion-safe:animate-bell-ring" />
                </span>
                {count} new announcement{count === 1 ? '' : 's'}
              </p>
              <button
                ref={closeAllRef}
                type="button"
                onClick={closeAll}
                className="group flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/30 transition-colors hover:cursor-pointer hover:bg-white hover:text-heading"
              >
                Close all
                <FiX aria-hidden className="transition-transform duration-300 group-hover:rotate-90" />
              </button>
            </motion.div>

            {/* The cards. */}
            <div
              onPointerEnter={() => setPaused(true)}
              onPointerLeave={() => setPaused(false)}
              className="relative mt-6 h-[30rem] w-full"
            >
              <AnimatePresence
                onExitComplete={() => {
                  if (items.length === 0) setOpen(false)
                }}
              >
                {items.map((item, index) => {
                  const offset = slot(index, front, count)
                  const isFront = offset === 0
                  const near = Math.abs(offset) <= 1
                  const place = `translateX(${offset * SIDE_SHIFT}%) scale(${isFront ? 1 : SIDE_SCALE})`
                  return (
                    <motion.div
                      key={item.id}
                      initial={still ? { opacity: 0 } : { opacity: 0, transform: 'translateY(90px) scale(0.85)' }}
                      animate={{
                        opacity: near ? 1 : 0,
                        ...(still ? {} : { transform: place }),
                        // The first time, the cards are dealt in: the front one first, then the ones beside it.
                        transition: { duration: 0.6, ease: easeSmooth, delay: dealt ? 0 : 0.2 + Math.abs(offset) * 0.15 },
                      }}
                      exit={{
                        opacity: 0,
                        ...(still ? {} : { transform: `${place} translateY(-24px) scale(0.85)` }),
                        transition: { duration: 0.35, ease: easeSmooth, delay: closingAll ? Math.abs(offset) * 0.08 : 0 },
                      }}
                      style={{ zIndex: 10 - Math.abs(offset) }}
                      className="absolute inset-x-0 top-0 mx-auto w-[min(86vw,25rem)]"
                    >
                      {/* Dragging moves this inner layer; the outer one keeps the card's place in the slider. */}
                      <motion.div
                        drag={isFront && count > 1 && !still ? 'x' : false}
                        dragSnapToOrigin
                        dragElastic={0.6}
                        onDragStart={() => setPaused(true)}
                        onDragEnd={onDragEnd}
                        className={cn(isFront && count > 1 && 'cursor-grab active:cursor-grabbing')}
                      >
                        <AnnouncementCard
                          item={item}
                          isFront={isFront}
                          slideSeconds={count > 1 ? slideSeconds : 0}
                          paused={paused}
                          onTimeUp={() => step(1)}
                          onShow={() => step(offset)}
                          onClose={() => closeOne(item.id)}
                          onFollow={closeAll}
                        />
                      </motion.div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>

            {/* Previous / next. */}
            {count > 1 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: closingAll ? 0 : 1, transition: { duration: 0.4, delay: closingAll ? 0 : 0.6 } }}
                className="mt-6 flex items-center gap-3"
              >
                {([-1, 1] as const).map((by) => (
                  <button
                    key={by}
                    type="button"
                    onClick={() => step(by)}
                    aria-label={by < 0 ? 'Previous announcement' : 'Next announcement'}
                    className="grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/30 transition-colors hover:cursor-pointer hover:bg-white hover:text-heading"
                  >
                    {by < 0 ? <FiArrowLeft aria-hidden /> : <FiArrowRight aria-hidden />}
                  </button>
                ))}
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

interface AnnouncementCardProps {
  item: Announcement
  /** Whether this card is the one in front (the others are shown behind it, to either side). */
  isFront: boolean
  /** Seconds before the slider moves on (0: it stays). */
  slideSeconds: number
  paused: boolean
  onTimeUp: () => void
  /** Brings this card to the front (a click on a card behind). */
  onShow: () => void
  onClose: () => void
  /** Called when the visitor follows the card's link: the popup closes. */
  onFollow: () => void
}

/**
 * One announcement as a tall card: its photo with a tag on the brand gradient, the title, the message, an optional
 * link, its own ✕, and (on the front card) a bar along the bottom showing the time left before the slider moves on.
 * A card behind the front one is shaded and, when clicked, comes to the front.
 */
function AnnouncementCard({ item, isFront, slideSeconds, paused, onTimeUp, onShow, onClose, onFollow }: AnnouncementCardProps) {
  const newTab = item.action?.newTab === true || (item.action?.href.startsWith('http') ?? false)

  return (
    <article className="relative flex h-[30rem] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl shadow-heading/40 select-none">
      {item.imageUrl && (
        <div className="relative h-52 shrink-0 overflow-hidden bg-surface">
          <img src={item.imageUrl} alt="" draggable={false} className="h-full w-full object-cover" />
          <span aria-hidden className="absolute inset-0 bg-linear-to-t from-heading/40 to-transparent" />
          {item.tag && (
            <span className="absolute bottom-3 left-4 rounded-full bg-linear-to-r from-primary to-secondary px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-white shadow-md">
              {item.tag}
            </span>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col p-6">
        {!item.imageUrl && item.tag && (
          <span className="mb-2 self-start rounded-full bg-linear-to-r from-primary to-secondary px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-white">
            {item.tag}
          </span>
        )}
        <h2 className="text-xl leading-snug">{item.title}</h2>
        <p className="mt-2 text-sm leading-relaxed">{item.message}</p>
        {item.action && (
          <AppLink
            href={item.action.href}
            onClick={onFollow}
            tabIndex={isFront ? undefined : -1}
            target={newTab ? '_blank' : undefined}
            rel={newTab ? 'noopener noreferrer' : undefined}
            className="group mt-auto inline-flex items-center gap-2 self-start rounded-full bg-linear-to-r from-primary to-secondary px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary/25"
          >
            {item.action.label}
            {newTab ? (
              <FiExternalLink aria-hidden />
            ) : (
              <FiArrowRight aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
            )}
          </AppLink>
        )}
      </div>

      <button
        type="button"
        onClick={onClose}
        tabIndex={isFront ? undefined : -1}
        aria-label={`Close: ${item.title}`}
        className={cn(
          'absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center hover:cursor-pointer rounded-full ring-1 transition-colors',
          // See-through like the arrow buttons. Over a photo it carries a light navy tint, so the white ✕ shows even
          // on a bright picture; on a plain white card the colours are the other way round.
          item.imageUrl
            ? 'bg-heading/35 text-white ring-white/40 backdrop-blur-sm hover:bg-white hover:text-heading'
            : 'bg-heading/5 text-heading ring-heading/15 hover:bg-heading hover:text-white ',
        )}
      >
        <FiX aria-hidden />
      </button>

      {/* Front card: time left before the slider moves on (the end of this bar moves it on). */}
      {isFront && slideSeconds > 0 && (
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1  bg-line">
          <div
            onAnimationEnd={onTimeUp}
            className="h-full origin-left animate-countdown  bg-linear-to-r from-primary to-secondary"
            style={{ animationDuration: `${slideSeconds}s`, animationPlayState: paused ? 'paused' : 'running' }}
          />
        </div>
      )}

      {/* A card behind the front one: shaded, and a click brings it to the front. */}
      <button
        type="button"
        onClick={onShow}
        tabIndex={-1}
        aria-hidden
        className={cn(
          'absolute inset-0 z-20 bg-heading/30 transition-opacity duration-500 hover:cursor-pointer',
          isFront ? 'pointer-events-none opacity-0' : 'opacity-100',
        )}
      />
    </article>
  )
}
