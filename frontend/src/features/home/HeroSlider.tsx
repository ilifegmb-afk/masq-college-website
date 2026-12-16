import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, RefObject } from 'react'
import { motion, useInView } from 'motion/react'
import type { Variants } from 'motion/react'
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi'
import { useAutoplay, usePrefersReducedMotion, useSplashGone } from '@/hooks'
import { cn, easeCurtain, easeSmooth } from '@/lib'
import type { HeroContent } from '@/types/home'

const AUTOPLAY_MS = 4500
/** How long a new slide takes to wipe across the previous one, in seconds. */
const WIPE_S = 0.8
/** How far a swipe must travel, in pixels, to change the slide. */
const SWIPE_PX = 50
/**
 * How wide the photos are drawn, for picking a copy from a slide's `srcSet`. The photos (2.13 : 1) cover the slider,
 * so on phones (288px tall) and tablets (440px tall) they are drawn wider than the screen; from lg the slider is
 * screen-wide and the photo with it. Phones are given as 580px, a little under the 614px drawn, so a typical phone
 * screen (1.75 pixels per point) takes the 1024 copy, about 5% short of full sharpness, at two thirds the size of the
 * 1280 one. Only used for slides that have a `srcSet` (the admin's banners have none yet).
 */
const PHOTO_SIZES = '(min-width: 1024px) 100vw, (min-width: 640px) 940px, 580px'
/**
 * How long after the page shows (ms) the other photos start downloading: after the first photo has been drawn, so
 * PageSpeed does not count them against it, and still seconds before the slideshow first moves on (AUTOPLAY_MS).
 */
const LOAD_REST_AFTER_MS = 1000

/** Which way the slides are moving (1 = next, -1 = previous) and how long the wipe takes. */
interface Move {
  direction: number
  duration: number
}

/**
 * The new slide wipes in from the side it comes from, over the previous slide, which drifts a little the
 * other way as it is covered. The other slides are hidden.
 *
 * The drift (and the photo's slow zoom below) are whole `transform` strings rather than Motion's separate x / scale
 * values, so the browser runs them on the graphics card; separate values would be recalculated in JavaScript on every
 * frame for as long as the slider is on screen.
 */
const slideVariants: Variants = {
  current: ({ direction, duration }: Move) => ({
    clipPath: [direction > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)', 'inset(0% 0% 0% 0%)'],
    transform: 'translateX(0%)',
    visibility: 'visible',
    transition: { clipPath: { duration, ease: easeCurtain }, default: { duration: 0 } },
  }),
  // Shown in full straight away, in case it was still wiping in when the slide changed again.
  previous: ({ direction, duration }: Move) => ({
    clipPath: 'inset(0% 0% 0% 0%)',
    transform: direction > 0 ? 'translateX(-8%)' : 'translateX(8%)',
    transition: { transform: { duration, ease: easeCurtain }, default: { duration: 0 } },
  }),
  idle: { transform: 'translateX(0%)', visibility: 'hidden', transition: { duration: 0 } },
}

const arrowClass =
  'absolute top-1/2 z-40 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/30 text-xl text-white transition hover:bg-white hover:text-primary sm:flex'

/** Full-width photo slider at the top of the homepage. Swipe, the arrows or the dots change the photo. */
export function HeroSlider({ content }: { content: HeroContent }) {
  const { slides } = content
  const count = slides.length
  const [{ index, previous, direction }, setSlide] = useState({ index: 0, previous: -1, direction: 1 })
  const [paused, setPaused] = useState(false)
  // The first photo is already in place under the loading screen; the slideshow starts once that screen goes.
  const splashGone = useSplashGone()
  // Only the first photo downloads at first, so on a slow connection it does not share the line with the others. The
  // rest follow a moment after it has arrived and the page is showing, well before the slideshow reaches them.
  const [firstPhotoDone, setFirstPhotoDone] = useState(false)
  const [loadAll, setLoadAll] = useState(false)
  useEffect(() => {
    if (!firstPhotoDone || !splashGone || loadAll) return
    const timer = window.setTimeout(() => setLoadAll(true), LOAD_REST_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [firstPhotoDone, splashGone, loadAll])
  const reducedMotion = usePrefersReducedMotion()
  // Scrolled out of sight, the slideshow waits, so it does not keep the browser busy further down the page.
  const sectionRef = useRef<HTMLElement>(null)
  const top = useDistanceFromPageTop(sectionRef)
  const onScreen = useInView(sectionRef)
  const playing = count > 1 && !paused && splashGone && onScreen

  const goTo = useCallback(
    (to: number, dir: number) =>
      setSlide((slide) => (to === slide.index ? slide : { index: to, previous: slide.index, direction: dir })),
    [],
  )
  const next = useCallback(
    () => setSlide((slide) => ({ index: (slide.index + 1) % count, previous: slide.index, direction: 1 })),
    [count],
  )
  const prev = useCallback(
    () => setSlide((slide) => ({ index: (slide.index - 1 + count) % count, previous: slide.index, direction: -1 })),
    [count],
  )

  useAutoplay(next, AUTOPLAY_MS, playing, index)

  if (count === 0) return null

  const move: Move = { direction, duration: reducedMotion ? 0 : WIPE_S }

  return (
    <motion.section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="Featured"
      // isolate keeps the slides' z-index inside the slider, so the flash news strip laid over it stays on top.
      // touch-pan-y: a sideways swipe changes the slide, while scrolling up and down still moves the page.
      // On laptops and desktops the slider fills exactly the rest of the screen below the header and menu bar, so
      // the whole photo is seen without scrolling (never shorter than 26rem). Phones and tablets keep a fixed
      // height: a screen-tall slider there would crop these wide photos to a thin strip.
      style={{ '--hero-top': `${top}px` } as CSSProperties}
      className="relative isolate h-72 touch-pan-y overflow-hidden bg-heading sm:h-110 lg:h-[calc(100svh-var(--hero-top))] lg:min-h-104"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onPanEnd={(_, info) => {
        if (count < 2 || Math.abs(info.offset.x) < SWIPE_PX) return
        if (info.offset.x < 0) next()
        else prev()
      }}
    >
      {slides.map((slide, i) => {
        const role = i === index ? 'current' : i === previous ? 'previous' : 'idle'
        // While its slide is on show the photo slowly zooms out. It is reset once the slide is hidden. With reduced
        // motion it holds still (MotionConfig does not cover `transform` strings, so it is checked here).
        const zoomedIn = !reducedMotion && (role === 'idle' || !splashGone)
        // A slide that is on show (or just changed away from) always has its photo, even before the rest load.
        const load = i === 0 || role !== 'idle' || loadAll
        // The slide's text (if any) shows once its slide is on show, and stays while the next one covers it.
        const textShown = role === 'previous' || (role === 'current' && splashGone)

        return (
          <motion.div
            key={slide.id}
            inert={role !== 'current'}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            custom={move}
            variants={slideVariants}
            initial={false}
            animate={role}
            className={cn(
              'absolute inset-0 overflow-hidden',
              role === 'current' ? 'z-20' : role === 'previous' ? 'z-10' : 'pointer-events-none',
            )}
          >
            <motion.img
              src={load ? slide.imageUrl : undefined}
              srcSet={load ? slide.srcSet : undefined}
              sizes={slide.srcSet ? PHOTO_SIZES : undefined}
              alt={slide.alt}
              draggable={false}
              // The first photo is what visitors see first, so it is fetched ahead of the others.
              fetchPriority={i === 0 ? 'high' : 'low'}
              // The first photo is drawn with the rest of the page; the others are decoded off the main thread.
              decoding={i === 0 ? 'auto' : 'async'}
              onLoad={i === 0 ? () => setFirstPhotoDone(true) : undefined}
              onError={i === 0 ? () => setFirstPhotoDone(true) : undefined}
              initial={false}
              animate={{ transform: zoomedIn ? 'scale(1.1)' : 'scale(1)' }}
              transition={zoomedIn ? { duration: 0 } : { duration: AUTOPLAY_MS / 1000 + WIPE_S + 1, ease: 'easeOut' }}
              // object-top: where the photo is cropped to fit, the bottom goes, not the top, which holds the college's name
              // on the signs and banners. The zoom also grows from the top, for the same reason.
              style={{ transformOrigin: 'top center' }}
              className="absolute inset-0 h-full w-full object-cover object-top"
            />

            {/* Optional text: on a small, lightly tinted panel in the bottom-left corner (above the dots), only as wide
                as its text, so most of the photo stays clear. On phones and tablets it lines up with the page content;
                on laptops and desktops with the header's wider bars, a little further left. The whole text always
                shows (smaller from tablets up). It rises in as its slide finishes wiping in, and stays put while the
                slide is being covered. */}
            {(slide.title || slide.text) && (
              <div className="pointer-events-none absolute inset-x-0 bottom-10 sm:bottom-12 lg:bottom-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:max-w-360 lg:px-8">
                  <motion.div
                    initial={false}
                    animate={
                      textShown
                        ? { opacity: 1, transform: 'translateY(0px)' }
                        : { opacity: 0, transform: 'translateY(16px)' }
                    }
                    transition={
                      textShown && !reducedMotion
                        ? { duration: 0.6, delay: WIPE_S * 0.6, ease: easeSmooth }
                        : { duration: 0 }
                    }
                    className="w-fit max-w-[80%] rounded-lg bg-heading/40 px-3 py-2 text-white sm:max-w-xs lg:max-w-sm"
                  >
                    {slide.title && (
                      <p className="line-clamp-2 text-sm leading-snug font-semibold sm:text-[0.8125rem] lg:text-sm">{slide.title}</p>
                    )}
                    {slide.text && (
                      <p
                        className={cn(
                          'text-xs leading-relaxed text-white/85 sm:text-[0.6875rem]',
                          slide.title && 'mt-0.5 sm:mt-1',
                        )}
                      >
                        {slide.text}
                      </p>
                    )}
                  </motion.div>
                </div>
              </div>
            )}
          </motion.div>
        )
      })}

      {count > 1 && (
        <>
          <button type="button" onClick={prev} aria-label="Previous slide" className={cn(arrowClass, 'left-4 lg:left-8')}>
            <FiArrowLeft aria-hidden />
          </button>
          <button type="button" onClick={next} aria-label="Next slide" className={cn(arrowClass, 'right-4 lg:right-8')}>
            <FiArrowRight aria-hidden />
          </button>

          <div className="absolute inset-x-0 bottom-5 z-40 flex justify-center gap-2">
            {slides.map((slide, i) => {
              const active = i === index

              return (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={active}
                  onClick={() => goTo(i, i > index ? 1 : -1)}
                  className={cn(
                    'relative h-2.5 overflow-hidden rounded-full transition-all',
                    active ? cn('w-8', playing ? 'bg-white/40' : 'bg-white') : 'w-2.5 bg-white/50 hover:bg-white/80',
                  )}
                >
                  {/* The current dot fills up until the next slide (it restarts when autoplay resumes, like the timer).
                      A `transform` string, so the browser runs it; with reduced motion it is full at once. */}
                  {active && playing && (
                    <motion.span
                      aria-hidden
                      initial={{ transform: 'scaleX(0)' }}
                      animate={{ transform: 'scaleX(1)' }}
                      transition={{ duration: reducedMotion ? 0 : AUTOPLAY_MS / 1000, ease: 'linear' }}
                      className="absolute inset-0 origin-left rounded-full bg-white"
                    />
                  )}
                </button>
              )
            })}
          </div>
        </>
      )}
    </motion.section>
  )
}

/**
 * How far below the top of the page the element starts, in pixels (the height of everything above it: the top
 * strip, the header and the menu bar). Measured again when the window is resized or anything on the page changes
 * size, e.g. once the site font has loaded.
 */
function useDistanceFromPageTop(ref: RefObject<HTMLElement | null>): number {
  const [top, setTop] = useState(160)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return

    const measure = () => setTop(Math.round(element.getBoundingClientRect().top + window.scrollY))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [ref])

  return top
}
