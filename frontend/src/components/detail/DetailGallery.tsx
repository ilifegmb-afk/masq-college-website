import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { motion, useInView, useMotionValue, useScroll, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { FiArrowRight, FiArrowUp, FiMaximize2 } from 'react-icons/fi'
import { BlurFade, Container, Lightbox } from '@/components/ui'
import { usePrefersReducedMotion } from '@/hooks'
import { cn, easeSmooth } from '@/lib'
import type { Photo } from '@/types/common'

/** The photos take turns in these shapes, so the row reads like a contact sheet rather than a grid. */
const SHAPES = ['aspect-3/2', 'aspect-4/5', 'aspect-4/3', 'aspect-1/1', 'aspect-16/10', 'aspect-5/6']

const WIDE_SCREEN = '(min-width: 1024px)'

function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(WIDE_SCREEN)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** Where the row's photos sit: each one's middle along the row, and the width of the window onto it. */
interface RowLayout {
  centres: number[]
  width: number
}

interface DetailGalleryProps {
  photos: Photo[]
  /** The small line above the heading, e.g. "Moments from the event". */
  eyebrow: string
  /** The heading, e.g. "Event Gallery". */
  title: string
}

/**
 * The photos at the foot of a detail page (an event, an alumni chapter) in one long row, moving like a film reel. On a
 * wide screen the section pins below the menu bar (the bar marked data-menu-bar) as it reaches it, and scrolling the
 * page down moves the row sideways until the last photo is in view; then the page carries on. On small screens the
 * row is swiped sideways by hand, snapping to each photo. Either way, photos sit flat and full size in the middle of
 * the screen, and turn slightly, shrink and fade as they near either side, as if on a curved strip; each photo also
 * drifts a little inside its frame. When the gallery first comes into view the photos rise in one after another. They
 * start loading well before they are reached, and each fades in from a soft zoom as soon as it has loaded. Clicking a
 * photo opens it large, to step through the rest. With reduced motion the row is scrolled by hand and the photos stay
 * flat and still.
 */
export function DetailGallery({ photos, eyebrow, title }: DetailGalleryProps) {
  const headingId = useId()
  const section = useRef<HTMLElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)

  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE_SCREEN).matches, () => false)
  const reducedMotion = usePrefersReducedMotion()
  // How far the row has to move to bring its last photo into view, and the height of the sticky menu bar it pins under.
  const [size, setSize] = useState({ distance: 0, bar: 0 })
  const [layout, setLayout] = useState<RowLayout>({ centres: [], width: 0 })
  const pinned = wide && !reducedMotion && size.distance > 0

  // Start loading the photos about a screen before the gallery is reached, all at once: inside the clipped row the
  // browser's own lazy loading would wait until each photo slid into view.
  const near = useInView(section, { once: true, margin: '0px 0px 100% 0px' })
  // The row itself, not the section: while pinned the section is many screens tall, so a share of it never shows at once.
  const shown = useInView(viewport, { once: true, amount: 0.25 })

  useLayoutEffect(() => {
    const measure = () => {
      if (!track.current || !viewport.current) return
      const width = viewport.current.clientWidth
      const distance = Math.max(0, track.current.scrollWidth - width)
      const bar = document.querySelector<HTMLElement>('[data-menu-bar]')?.offsetHeight ?? 0
      setSize((last) => (last.distance === distance && last.bar === bar ? last : { distance, bar }))
      const items = [...track.current.children] as HTMLElement[]
      setLayout({ centres: items.map((item) => item.offsetLeft + item.offsetWidth / 2), width })
    }
    measure()
    // The menu bar too: it can still be unsized on the first measure, while the page is coming in.
    const observer = new ResizeObserver(measure)
    for (const element of [track.current, viewport.current, document.querySelector('[data-menu-bar]')]) {
      if (element) observer.observe(element)
    }
    return () => observer.disconnect()
  }, [])

  // 0 when the section's top reaches the menu bar (it pins), 1 when its bottom reaches the window's bottom (it lets go).
  const { scrollYProgress } = useScroll({ target: section, offset: [`start ${size.bar}px`, 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -size.distance])
  // How far the row has moved left, either way it moves: pinned by the page's scroll, or swiped by hand.
  const { scrollX } = useScroll({ container: viewport })
  const swiped = useTransform(scrollX, (value) => -value)
  const shift = pinned ? x : swiped

  const openPhoto = (photoIndex: number) => {
    setIndex(photoIndex)
    setOpen(true)
  }

  return (
    <section
      ref={section}
      aria-labelledby={headingId}
      // Tall enough that scrolling through it moves the row its whole length while it stays pinned.
      style={pinned ? { height: `calc(100vh - ${size.bar}px + ${size.distance}px)` } : undefined}
      className="relative"
    >
      <div
        style={pinned ? { top: size.bar, height: `calc(100vh - ${size.bar}px)` } : undefined}
        className={cn('flex flex-col overflow-x-clip', pinned && 'sticky pt-6')}
      >
        <Container>
          <BlurFade>
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <div>
                <p className="text-sm font-semibold tracking-wider text-primary uppercase">{eyebrow}</p>
                <h2 id={headingId} className="mt-1 text-2xl sm:text-3xl">
                  {title}
                </h2>
              </div>
              <div className="flex w-full max-w-xs flex-col items-start gap-3 text-sm font-medium sm:w-auto sm:items-end">
                {/* Above the scroll hint: jumps straight back to the top of the page. */}
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0 })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-semibold text-heading transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <FiArrowUp aria-hidden />
                  Skip to top
                </button>
                <div className="flex items-center gap-4">
                <span className="flex shrink-0 items-center gap-1.5">
                  {photos.length} photos
                  <span aria-hidden className="text-body/40">
                    ·
                  </span>
                  {pinned ? 'Scroll to explore' : 'Swipe to explore'}
                  <FiArrowRight aria-hidden className="text-primary" />
                </span>
                {pinned && (
                  <span aria-hidden className="h-1 w-24 overflow-hidden rounded-full bg-line sm:w-32">
                    <motion.span
                      style={{ scaleX: scrollYProgress }}
                      className="block h-full origin-left rounded-full bg-linear-to-r from-primary to-secondary"
                    />
                  </span>
                )}
                </div>
              </div>
            </div>
          </BlurFade>
        </Container>

        <div
          ref={viewport}
          className={cn(
            'mt-6',
            // By hand: a sideways scroll that snaps to each photo, lined up with the page's content edge.
            !pinned &&
              'scrollbar-slim snap-x snap-mandatory overflow-x-auto scroll-px-4 pb-4 sm:scroll-px-6 lg:scroll-px-[max(2rem,calc((100%-80rem)/2+2rem))]',
          )}
        >
          <motion.ul
            ref={track}
            style={pinned ? { x } : undefined}
            // The side padding lines the first and last photo up with the content above (Container: max-w-7xl, px-8).
            // relative: the photos' offsetLeft is measured from the row's own edge.
            className="relative flex w-max gap-4 px-4 py-4 will-change-transform sm:px-6 lg:gap-6 lg:px-[max(2rem,calc((100%-80rem)/2+2rem))]"
          >
            {photos.map((photo, photoIndex) => (
              <motion.li
                // A new key when the row switches between pinned and swiped, so each photo follows the right movement.
                key={`${pinned}-${photo.url}`}
                initial={reducedMotion ? false : { opacity: 0, y: 48 }}
                animate={shown ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.8, delay: Math.min(photoIndex, 6) * 0.08, ease: easeSmooth }}
                className="shrink-0 snap-start"
              >
                <GalleryPhoto
                  photo={photo}
                  shape={SHAPES[photoIndex % SHAPES.length]}
                  shift={reducedMotion ? undefined : shift}
                  centre={layout.centres[photoIndex] ?? 0}
                  width={layout.width}
                  load={near}
                  onOpen={() => openPhoto(photoIndex)}
                />
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </div>

      <Lightbox photos={photos} index={index} onIndexChange={setIndex} open={open} onClose={() => setOpen(false)} />
    </section>
  )
}

interface GalleryPhotoProps {
  photo: Photo
  /** Tailwind aspect class: the frame's shape. Its height is fixed, so this sets its width. */
  shape: string
  /** How far the row has moved left, in pixels; left out with reduced motion (the photo stays flat and still). */
  shift?: MotionValue<number>
  /** The photo's middle, measured along the row from its left edge. */
  centre: number
  /** The width of the window onto the row. */
  width: number
  /** Load the photo now, rather than when the browser thinks it is close. */
  load: boolean
  onOpen: () => void
}

function GalleryPhoto({ photo, shape, shift, centre, width, load, onOpen }: GalleryPhotoProps) {
  const [loaded, setLoaded] = useState(false)
  const image = useRef<HTMLImageElement>(null)
  // A photo from the browser's cache may have finished before React was listening.
  useEffect(() => {
    if (image.current?.complete && image.current.naturalWidth > 0) setLoaded(true)
  }, [load])

  // Where the photo is on screen: -1 at the left edge, 0 in the middle, 1 at the right edge (and beyond, held there).
  const still = useMotionValue(0)
  const position = useTransform(shift ?? still, (moved) => {
    if (!width) return 0
    return Math.max(-1.2, Math.min(1.2, (centre + moved - width / 2) / (width / 2)))
  })
  // Flat across the middle of the screen, curving away over the outer quarter on each side, like a curved film strip.
  const curve = [-1.2, -0.6, 0.6, 1.2]
  const scale = useTransform(position, curve, [0.8, 1, 1, 0.8])
  const rotateY = useTransform(position, curve, [16, 0, 0, -16])
  const opacity = useTransform(position, curve, [0.45, 1, 1, 0.45])
  // The picture lags a little behind its frame as the row moves.
  const drift = useTransform(position, [-1, 1], ['6%', '-6%'])

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={`View photo: ${photo.alt}`}
      style={shift ? { scale, rotateY, opacity, transformPerspective: 1100 } : undefined}
      className={cn(
        'group relative block h-56 overflow-hidden rounded-2xl bg-surface shadow-[0_18px_40px_-24px_rgb(25_35_53/0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:h-80 lg:h-[min(64vh,38rem)]',
        shape,
      )}
    >
      {/* A soft shimmer while the photo is on its way. */}
      {!loaded && (
        <span aria-hidden className="absolute inset-0 animate-pulse bg-linear-to-br from-surface via-line/60 to-surface" />
      )}
      <motion.div style={shift ? { x: drift, scale: 1.14 } : undefined} className="absolute inset-0">
        <img
          ref={image}
          src={photo.url}
          alt=""
          loading={load ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(true)}
          className={cn(
            'h-full w-full object-cover transition-[opacity,scale] duration-700 ease-smooth group-hover:scale-105',
            loaded ? 'scale-100 opacity-100' : 'scale-110 opacity-0',
          )}
        />
      </motion.div>
      {/* An enlarge icon in the corner, shown while hovered or focused. */}
      <span
        aria-hidden
        className="absolute top-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-heading/40 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <FiMaximize2 />
      </span>
    </motion.button>
  )
}
