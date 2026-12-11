import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion, useInView } from 'motion/react'
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi'
import { RiDoubleQuotesL } from 'react-icons/ri'
import { Avatar, BlurFade, Container, SectionHeading } from '@/components/ui'
import { useAutoplay, usePrefersReducedMotion } from '@/hooks'
import { cn, easeSmooth, initialsOf } from '@/lib'
import type { NotableAlumnus } from '@/types/alumni'

/** How long each person stays in the spotlight before the next one, in milliseconds. */
const AUTOPLAY_MS = 7000

interface NotableAlumniProps {
  people: NotableAlumnus[]
  description: string
}

/**
 * Notable alumni, one at a time in a spotlight: a large portrait on a tilted brand-coloured plate, and beside it their
 * words, name, achievement and batch. A row of small portraits below picks who is shown (a ring slides to the chosen
 * one), with previous and next buttons. The spotlight moves on by itself every few seconds while it is on screen,
 * and waits while the mouse or keyboard focus is on it, or for visitors who prefer reduced motion.
 */
export function NotableAlumni({ people, description }: NotableAlumniProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const onScreen = useInView(sectionRef, { amount: 0.3 })
  const reducedMotion = usePrefersReducedMotion()

  const count = people.length
  const show = (next: number) => setIndex((next + count) % count)
  useAutoplay(() => show(index + 1), AUTOPLAY_MS, onScreen && !paused && !reducedMotion && count > 1, index)

  if (count === 0) return null
  const person = people[index]

  return (
    <section ref={sectionRef} id="notable" className="relative isolate scroll-mt-20 overflow-hidden bg-surface py-16 lg:py-24">
      {/* A very large, pale quotation mark behind the spotlight. */}
      <RiDoubleQuotesL aria-hidden className="pointer-events-none absolute -top-10 right-[4%] -z-10 text-[22rem] text-primary/[0.04]" />

      <Container>
        <SectionHeading intro={{ title: 'Notable Alumni', highlight: 'Notable', description }} />

        <BlurFade delay={0.1}>
          <div
            className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            {/* The portrait, on a gradient plate tilted a little behind it. */}
            <div className="relative mx-auto w-full max-w-xs sm:max-w-sm lg:mx-0 lg:max-w-[25rem]">
              <div
                aria-hidden
                className="absolute inset-0 -z-10 translate-x-4 translate-y-4 rotate-3 rounded-4xl bg-linear-to-br from-primary/30 to-secondary/30"
              />
              <div className="relative aspect-4/5 overflow-hidden rounded-4xl bg-white shadow-xl">
                <AnimatePresence initial={false}>
                  {person.photoUrl ? (
                    <motion.img
                      key={person.id}
                      src={person.photoUrl}
                      alt={person.name}
                      loading="lazy"
                      decoding="async"
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.8, ease: easeSmooth }}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <motion.span
                      key={person.id}
                      aria-hidden
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 grid place-items-center bg-linear-to-br from-primary to-secondary text-7xl font-semibold text-white"
                    >
                      {initialsOf(person.name)}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="min-w-0">
              {/* Their words: the old ones fade up and out, then the new ones rise in. */}
              <div className="min-h-60 sm:min-h-52">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.figure
                    key={person.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.5, ease: easeSmooth }}
                  >
                    <RiDoubleQuotesL aria-hidden className="text-5xl text-secondary" />
                    {person.quote && (
                      <blockquote className="mt-4 text-xl leading-relaxed font-medium text-heading sm:text-2xl">{person.quote}</blockquote>
                    )}
                    <figcaption className="mt-8 flex items-center gap-4">
                      <span aria-hidden className="h-0.5 w-10 shrink-0 rounded-full bg-linear-to-r from-primary to-secondary" />
                      <span className="min-w-0">
                        <span className="block text-lg font-semibold text-heading">{person.name}</span>
                        <span className="block text-sm">
                          <span className="font-medium text-primary">{person.achievement}</span>
                          <span aria-hidden className="mx-2 text-body/40">
                            ·
                          </span>
                          {person.batch}
                        </span>
                      </span>
                    </figcaption>
                  </motion.figure>
                </AnimatePresence>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-heading/10 pt-8">
                <ul aria-label="Choose an alumnus" className="flex flex-wrap gap-3">
                  {people.map((item, itemIndex) => {
                    const active = itemIndex === index
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          aria-label={`${item.name}, ${item.achievement}`}
                          aria-pressed={active}
                          onClick={() => setIndex(itemIndex)}
                          className="group relative block rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                        >
                          {item.photoUrl ? (
                            <img
                              src={item.photoUrl}
                              alt=""
                              loading="lazy"
                              className={cn(
                                'h-12 w-12 rounded-full object-cover object-top transition duration-300 sm:h-14 sm:w-14',
                                !active && 'opacity-60 grayscale group-hover:opacity-100 group-hover:grayscale-0',
                              )}
                            />
                          ) : (
                            <Avatar name={item.name} size="sm" />
                          )}
                          {active && <motion.span layoutId="notable-ring" className="absolute -inset-1 rounded-full ring-2 ring-primary" />}
                        </button>
                      </li>
                    )
                  })}
                </ul>

                <div className="flex gap-2">
                  <ArrowButton label="Previous alumnus" onClick={() => show(index - 1)}>
                    <FiArrowLeft aria-hidden />
                  </ArrowButton>
                  <ArrowButton label="Next alumnus" onClick={() => show(index + 1)}>
                    <FiArrowRight aria-hidden />
                  </ArrowButton>
                </div>
              </div>
            </div>
          </div>
        </BlurFade>
      </Container>
    </section>
  )
}

function ArrowButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-11 w-11 place-items-center rounded-full border border-heading/15 bg-white text-lg text-heading transition-colors hover:border-primary hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {children}
    </button>
  )
}
