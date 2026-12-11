import { useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'motion/react'
import { FiCalendar } from 'react-icons/fi'
import { BlurFade, ButtonLink, Container, HighlightedTitle } from '@/components/ui'
import { useAutoplay, useCountUp, useFormatters, usePrefersReducedMotion, useSplashGone } from '@/hooks'
import { cn } from '@/lib'
import type { AdmissionLanding } from '@/types/admissions'
import type { StatItem } from '@/types/home'
import { ApplyButton } from './ApplyButton'

/** How long each campus photo stays before the next one fades in, in milliseconds. */
const SLIDE_MS = 5000

interface AdmissionHeroProps {
  landing: AdmissionLanding
  /** The college's headline figures (the same as on the home page). */
  stats: StatItem[]
}

/**
 * The top of the Admission page, on a soft blue and violet wash: an "Open" label with the year, the title, a few
 * lines about the campus, the Apply Now button, and the college's figures counting up. On the right, campus photos
 * fade from one to the next with a slow zoom, with the last date to apply on a small card beside them.
 */
export function AdmissionHero({ landing, stats }: AdmissionHeroProps) {
  const { hero, session, applyUrl } = landing

  return (
    <section id="top" className="events-surface relative isolate overflow-hidden">
      <div
        aria-hidden
        className="dot-pattern absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_60%)]"
      />

      <Container className="grid items-center gap-14 py-12 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div>
          <BlurFade inView={false}>
            <p className="inline-flex items-center gap-2.5 rounded-full bg-white py-1.5 pr-4 pl-1.5 text-sm font-semibold text-heading shadow-sm ring-1 ring-line">
              <span className="flex items-center gap-1.5 rounded-full bg-linear-to-r from-primary to-secondary px-2.5 py-0.5 text-[0.65rem] tracking-wider text-white uppercase">
                <span aria-hidden className="relative flex h-1.5 w-1.5">
                  <span className="absolute inset-0 animate-ping rounded-full bg-white motion-reduce:animate-none" />
                  <span className="relative h-1.5 w-1.5 rounded-full bg-white" />
                </span>
                Open
              </span>
              Admissions {session}
            </p>
          </BlurFade>

          <h1 className="mt-5 text-4xl leading-[1.1] tracking-tight sm:text-5xl xl:text-6xl">
            <HighlightedTitle text={hero.title} highlight={hero.highlight} inView={false} />
          </h1>

          <BlurFade inView={false} delay={0.3}>
            <p className="mt-6 max-w-xl text-lg">{hero.description}</p>
          </BlurFade>

          <BlurFade inView={false} delay={0.4} className="mt-9 flex flex-wrap items-center gap-4">
            <ApplyButton href={applyUrl} size="lg" />
            <ButtonLink href="#campus" variant="outline" className="rounded-full">
              Explore the campus
            </ButtonLink>
          </BlurFade>

          <BlurFade inView={false} delay={0.5}>
            <Stats items={stats} />
          </BlurFade>
        </div>

        <CampusSlideshow slides={hero.slides} deadline={hero.deadline} />
      </Container>
    </section>
  )
}

/** The college's figures, counting up from zero once they are on screen. */
function Stats({ items }: { items: StatItem[] }) {
  const ref = useRef<HTMLDListElement>(null)
  const seen = useInView(ref, { once: true })
  const splashGone = useSplashGone()

  return (
    <dl ref={ref} className="mt-12 grid grid-cols-2 gap-6 border-t border-line pt-8 sm:grid-cols-4">
      {items.map((item) => (
        <Stat key={item.id} item={item} start={seen && splashGone} />
      ))}
    </dl>
  )
}

function Stat({ item, start }: { item: StatItem; start: boolean }) {
  const { number } = useFormatters()
  const countRef = useCountUp(item.value, start, number)

  return (
    // The figure is shown above its label, but comes after it for screen readers (a term, then its value).
    // justify-end keeps the figures in line at the top when one label wraps to two lines.
    <div className="flex flex-col-reverse justify-end gap-1">
      <dt className="text-sm">{item.label}</dt>
      <dd className="text-3xl font-bold tracking-tight text-heading tabular-nums">
        {/* The count is written into this span by useCountUp. */}
        <span ref={countRef} />
        {item.suffix}
      </dd>
    </div>
  )
}

/**
 * Campus photos in a large rounded frame on a tilted gradient plate: each fades in over the last and zooms slowly
 * while it is shown, with its caption on a small tinted panel. The bars below the photo show (and pick) the current
 * one. A card beside the frame gives the last date to apply.
 */
function CampusSlideshow({ slides, deadline }: Pick<AdmissionLanding['hero'], 'slides' | 'deadline'>) {
  const [index, setIndex] = useState(0)
  const reducedMotion = usePrefersReducedMotion()
  const splashGone = useSplashGone()
  useAutoplay(() => setIndex((current) => (current + 1) % slides.length), SLIDE_MS, splashGone && !reducedMotion && slides.length > 1, index)

  const slide = slides[index]
  if (!slide) return null

  return (
    <BlurFade inView={false} delay={0.2} className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 translate-x-4 translate-y-4 rotate-2 rounded-4xl bg-linear-to-br from-primary/30 to-secondary/30"
      />
      <div className="relative aspect-4/3 overflow-hidden rounded-4xl bg-surface shadow-2xl">
        <AnimatePresence initial={false}>
          <motion.img
            key={slide.url}
            src={slide.url}
            alt={slide.alt}
            // The slow zoom is a whole `transform` string, so the browser runs it on the graphics card for as long as the
            // photo shows; with reduced motion it holds still (MotionConfig does not cover `transform` strings).
            initial={{ opacity: 0, transform: 'scale(1)' }}
            animate={{ opacity: 1, transform: reducedMotion ? 'scale(1)' : 'scale(1.08)' }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.8, ease: 'easeInOut' },
              transform: { duration: (SLIDE_MS + 2000) / 1000, ease: 'linear' },
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>

        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={slide.caption}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.2 } }}
            transition={{ duration: 0.4 }}
            className="absolute top-4 left-4 rounded-lg bg-heading/40 px-3 py-1.5 text-sm font-medium text-white"
          >
            {slide.caption}
          </motion.p>
        </AnimatePresence>

        <div className="absolute right-4 bottom-4 flex gap-1.5">
          {slides.map((item, itemIndex) => (
            <button
              key={item.url}
              type="button"
              aria-label={`Show photo: ${item.caption}`}
              aria-pressed={itemIndex === index}
              onClick={() => setIndex(itemIndex)}
              className={cn(
                'h-1.5 rounded-full transition-all duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
                itemIndex === index ? 'w-8 bg-white' : 'w-3 bg-white/50 hover:bg-white/80',
              )}
            />
          ))}
        </div>
      </div>

      <div className="absolute -bottom-7 left-4 flex animate-mascot-bob items-center gap-3 rounded-2xl bg-white py-3 pr-5 pl-3 shadow-xl ring-1 ring-line motion-reduce:animate-none sm:-left-8">
        <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-linear-to-br from-primary to-secondary text-lg text-white">
          <FiCalendar />
        </span>
        <div className="leading-tight">
          <p className="text-xs">{deadline.label}</p>
          <p className="mt-0.5 text-lg font-bold text-heading">{deadline.value}</p>
        </div>
      </div>
    </BlurFade>
  )
}
