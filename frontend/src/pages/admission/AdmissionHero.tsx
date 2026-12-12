import { useEffect, useRef, useState } from 'react'
import { useInView } from 'motion/react'
import { FiPause, FiPlay } from 'react-icons/fi'
import { BlurFade, Container, HighlightedTitle } from '@/components/ui'
import { useAutoplay, usePrefersReducedMotion, useSplashGone } from '@/hooks'
import { cn } from '@/lib'
import type { AdmissionLanding, CampusFacility } from '@/types/admissions'
import { ApplyButton } from './ApplyButton'
import { facilityIcons } from './facilityIcons'

/** How long each facility stays highlighted in the strip before the next one, in milliseconds. */
const FACILITY_MS = 4000

interface AdmissionHeroProps {
  landing: AdmissionLanding
}

/**
 * The top of the Admission page: the campus video fills the window below the header, playing on a loop without sound.
 * Over its lower part: the admissions year, the title and the Apply Now button on a soft dark glow (not a tint over the
 * whole video), and below them a strip of the campus facilities, each a link to its place in the Facilities section.
 * The strip highlights one facility after another while the video plays. A small button in the corner pauses both;
 * with reduced motion they start paused.
 */
export function AdmissionHero({ landing }: AdmissionHeroProps) {
  const { hero, session, applyUrl, facilities } = landing
  const sectionRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const splashGone = useSplashGone()
  // Scrolled out of sight, the video waits, so it does not keep the browser busy further down the page.
  const onScreen = useInView(sectionRef)
  const [paused, setPaused] = useState(reducedMotion)
  const [ready, setReady] = useState(false)
  const playing = splashGone && onScreen && !paused

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (playing) {
      video.play().catch((error: unknown) => {
        // The browser refused to start it on its own: show the play button so the visitor can.
        if (error instanceof DOMException && error.name === 'NotAllowedError') setPaused(true)
      })
    } else {
      video.pause()
    }
  }, [playing])

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative isolate h-[calc(100svh-4rem)] min-h-[36rem] overflow-hidden bg-heading lg:h-[calc(100svh-4.5rem)] lg:min-h-[34rem]"
    >
      {/* The first frame fades in once it has loaded, instead of popping in over the dark background. */}
      <video
        ref={videoRef}
        src={hero.videoUrl}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden
        onLoadedData={() => setReady(true)}
        className={cn('absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-700', ready ? 'opacity-100' : 'opacity-0')}
      />
      {/* A soft dark glow behind the text in the lower left, so it reads on bright frames; the rest of the video is
          left as it is. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom_left,rgb(0_0_0/0.55),transparent_65%)]"
      />

      <button
        type="button"
        aria-label={paused ? 'Play the campus video' : 'Pause the campus video'}
        onClick={() => setPaused((current) => !current)}
        className="absolute top-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-heading/40 text-white transition-colors hover:bg-heading/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:top-6 sm:right-6"
      >
        {paused ? <FiPlay aria-hidden className="translate-x-px" /> : <FiPause aria-hidden />}
      </button>

      <Container className="flex h-full flex-col justify-end pt-20 pb-5 sm:pb-8">
        <BlurFade inView={false}>
          <p className="inline-flex items-center gap-2.5 rounded-full bg-heading/40 py-1.5 pr-4 pl-3 text-sm font-medium text-white ring-1 ring-white/15">
            <span aria-hidden className="relative flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-white motion-reduce:animate-none" />
              <span className="relative h-2 w-2 rounded-full bg-white" />
            </span>
            Admissions {session} open
          </p>
        </BlurFade>

        <h1 className="mt-5 max-w-3xl text-4xl leading-[1.1] tracking-tight text-white [text-shadow:0_2px_18px_rgb(0_0_0/0.35)] sm:text-5xl xl:text-6xl">
          <HighlightedTitle text={hero.title} inView={false} />
        </h1>

        <BlurFade inView={false} delay={0.4} className="mt-7">
          <ApplyButton href={applyUrl} size="lg" />
        </BlurFade>

        <BlurFade inView={false} delay={0.5} className="mt-8 lg:mt-10">
          <FacilityStrip facilities={facilities} running={playing} />
        </BlurFade>
      </Container>
    </section>
  )
}

/**
 * The campus facilities in one row (two rows of three on phones) on a lightly tinted dark panel. While `running`, the
 * highlight moves from one facility to the next, with a thin line filling up above the current one; pointing at the
 * strip or moving into it with the keyboard holds it. Each facility links to its place in the Facilities section.
 */
function FacilityStrip({ facilities, running }: { facilities: CampusFacility[]; running: boolean }) {
  const [index, setIndex] = useState(0)
  const [held, setHeld] = useState(false)
  const cycling = running && !held && facilities.length > 1
  useAutoplay(() => setIndex((current) => (current + 1) % facilities.length), FACILITY_MS, cycling, index)

  return (
    <nav
      aria-label="Campus facilities"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHeld(false)
      }}
      className="rounded-2xl bg-heading/50 ring-1 ring-white/10"
    >
      <ul className="grid grid-cols-3 lg:grid-cols-6">
        {facilities.map((facility, itemIndex) => {
          const Icon = facilityIcons[facility.icon]
          const active = itemIndex === index
          return (
            <li key={facility.id} className="relative">
              <span aria-hidden className="absolute inset-x-3 top-0 h-0.5 overflow-hidden rounded-full bg-white/15 lg:inset-x-4">
                {/* A new line (new key) starts filling whenever the highlight starts moving again, in step with the
                    timer, which also starts again; while held the line stays full. */}
                {active && (
                  <span
                    key={cycling ? 'running' : 'held'}
                    className={cn('block h-full origin-left bg-white', cycling && 'animate-fill-up')}
                    style={cycling ? { animationDuration: `${FACILITY_MS}ms` } : undefined}
                  />
                )}
              </span>
              <a
                href={`#facility-${facility.id}`}
                onPointerEnter={() => setIndex(itemIndex)}
                onFocus={() => setIndex(itemIndex)}
                className={cn(
                  'flex h-full flex-col items-center gap-2 rounded-2xl px-2 py-4 text-center text-xs font-medium transition-colors duration-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white sm:text-sm lg:flex-row lg:gap-3 lg:px-4 lg:text-left',
                  active ? 'text-white' : 'text-white/70 hover:text-white',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'grid h-9 w-9 shrink-0 place-items-center rounded-xl text-lg transition-colors duration-300',
                    active ? 'bg-white text-primary' : 'bg-white/10',
                  )}
                >
                  <Icon />
                </span>
                {facility.title}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
