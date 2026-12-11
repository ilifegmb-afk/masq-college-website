import { FaQuoteLeft } from 'react-icons/fa'
import { FiCheck } from 'react-icons/fi'
import { BlurFade, ImageReveal, PanelHeading, TextBlocks, TextReveal } from '@/components/ui'
import { useCountUp, useFormatters, useInView, useSplashGone } from '@/hooks'
import { cn, initialsOf } from '@/lib'
import type { AboutDetail, Founder, FoundingFact, Milestone } from '@/types/about'

const twoDigits = (n: number) => String(n).padStart(2, '0')

/**
 * The Founders section of the About page: an introduction, the founding figures (counting up), the lead
 * founder on a dark feature panel, the co-founders on alternating sides, and a timeline that draws itself.
 */
export function FoundersView({ about }: { about: AboutDetail }) {
  const [lead, ...others] = about.founders

  return (
    <div>
      <PanelHeading title="Our Founders" description="The people who built MASQ College." />
      <BlurFade>
        <TextBlocks blocks={about.content.founders.blocks} />
      </BlurFade>

      {about.foundingFacts.length > 0 && <FoundingFacts facts={about.foundingFacts} />}

      {lead && (
        <div className="mt-14">
          <LeadFounder founder={lead} />
        </div>
      )}

      {others.length > 0 && (
        <div className="mt-20 space-y-20 lg:space-y-24">
          {others.map((founder, index) => (
            <FounderProfile key={founder.id} founder={founder} number={index + 2} reverse={index % 2 === 0} />
          ))}
        </div>
      )}

      {about.milestones.length > 0 && (
        <div className="mt-24">
          <Timeline milestones={about.milestones} />
        </div>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- Founding facts */

/** The founding figures in a row, divided by thin lines. They count up once scrolled into view. */
function FoundingFacts({ facts }: { facts: FoundingFact[] }) {
  const { ref, inView } = useInView<HTMLUListElement>()

  return (
    <ul ref={ref} className="mt-10 grid grid-cols-2 gap-y-8 border-y border-line py-8 lg:grid-cols-4">
      {facts.map((fact, index) => (
        <Fact key={fact.id} fact={fact} counting={inView} delay={index * 0.08} />
      ))}
    </ul>
  )
}

function Fact({ fact, counting, delay }: { fact: FoundingFact; counting: boolean; delay: number }) {
  const { number } = useFormatters()
  // Waits for the loading screen as well, so the count is seen rather than finishing behind it.
  const splashGone = useSplashGone()
  const countRef = useCountUp(fact.value, counting && splashGone, number)

  return (
    <li className="border-line px-4 first:pl-0 odd:border-r lg:border-r lg:px-6 lg:last:border-r-0">
      <BlurFade delay={delay}>
        <p className="bg-linear-to-r from-primary to-secondary bg-clip-text text-4xl font-bold leading-none text-transparent sm:text-5xl">
          {/* Screen readers get the final number, not every step of the count. */}
          <span className="sr-only">
            {number(fact.value)}
            {fact.suffix}
          </span>
          <span aria-hidden>
            {/* The count is written into this span by useCountUp. */}
            <span ref={countRef} />
            {fact.suffix}
          </span>
        </p>
        <p className="mt-2 text-sm font-medium">{fact.label}</p>
      </BlurFade>
    </li>
  )
}

/* ---------------------------------------------------------------- Portrait */

interface PortraitProps {
  founder: Founder
  /** On the dark panel the frame and initials use light colours. */
  onDark?: boolean
}

/**
 * A founder's photo, or their initials until a photo is added, with a thin frame offset behind it.
 * On hover the frame slides in a little closer.
 */
function Portrait({ founder, onDark = false }: PortraitProps) {
  return (
    <div className="group relative mr-4 mb-4">
      <div
        aria-hidden
        className={cn(
          'absolute inset-0 translate-x-4 translate-y-4 rounded-2xl border-2 transition-transform duration-500 ease-smooth group-hover:translate-x-2 group-hover:translate-y-2',
          onDark ? 'border-white/25' : 'border-primary/30',
        )}
      />
      <div className="relative overflow-hidden rounded-2xl shadow-xl">
        {founder.photoUrl ? (
          // Uncovered from the bottom up as it scrolls into view.
          <ImageReveal
            src={founder.photoUrl}
            delay={0.1}
            className="aspect-4/5 w-full"
            imageClassName="transition-[scale] duration-700 ease-smooth group-hover:scale-105"
          />
        ) : (
          <div
            aria-hidden
            className={cn(
              'flex aspect-4/5 w-full items-center justify-center text-7xl font-bold tracking-widest text-white/90 sm:text-8xl',
              onDark ? 'bg-linear-to-br from-primary to-secondary' : 'bg-linear-to-br from-heading via-heading to-primary',
            )}
          >
            {initialsOf(founder.name)}
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- Lead founder */

/**
 * The lead founder on a dark panel with soft brand-coloured glows: portrait, name and saying rising into
 * place word by word, their story, and what they gave to the college as numbered points.
 */
function LeadFounder({ founder }: { founder: Founder }) {
  const { name, role, years, quote, biography, contributions } = founder

  return (
    <article className="relative isolate overflow-hidden rounded-3xl bg-heading p-6 text-white shadow-2xl sm:p-10 lg:p-14">
      {/* Decoration: two soft glows and a faint dot texture. */}
      <div aria-hidden className="absolute -right-32 -top-32 -z-10 h-[34rem] w-[34rem] rounded-full bg-primary/70 blur-3xl" />
      <div aria-hidden className="absolute -bottom-40 -left-32 -z-10 h-[34rem] w-[34rem] rounded-full bg-secondary/55 blur-3xl" />
      <div aria-hidden className="absolute -left-32 -top-32 -z-10 h-[30rem] w-[30rem] rounded-full bg-primary/45 blur-3xl" />
      <div aria-hidden className="absolute -bottom-40 -right-32 -z-10 h-[30rem] w-[30rem] rounded-full bg-secondary/40 blur-3xl" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.07] dot-pattern" />

      {/* Photo with only the name, years and role beside it. */}
      <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-center sm:gap-12">
        <BlurFade direction="right" offset={32} className="w-48 shrink-0 sm:w-56">
          <Portrait founder={founder} onDark />
        </BlurFade>

        <div>
          <BlurFade delay={0.1}>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-secondary" />
              {role}
            </p>
          </BlurFade>
          <h3 className="mt-5 text-3xl text-white sm:text-4xl lg:text-5xl">
            <TextReveal text={name} delay={0.15} />
          </h3>
          {years && (
            <BlurFade delay={0.25}>
              <p className="mt-2 text-base font-medium tracking-wide text-white/70">{years}</p>
            </BlurFade>
          )}
        </div>
      </div>

      {/* Everything else sits below the photo, full width. */}
      <div className="mt-10">
        <blockquote className="relative">
          <FaQuoteLeft aria-hidden className="text-3xl text-secondary" />
          <p className="mt-3 text-2xl font-medium leading-snug text-white sm:text-3xl">
            <TextReveal text={quote} delay={0.3} />
          </p>
        </blockquote>

        <BlurFade delay={0.2}>
          <div className="mt-8 space-y-3 text-white/80">
            {biography.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </BlurFade>
      </div>

      {contributions && contributions.length > 0 && (
        <div className="mt-12 border-t border-white/10 pt-8">
          <h4 className="text-xs font-semibold uppercase tracking-widest text-white/60">Their contribution</h4>
          <ol className="mt-5 grid gap-6 sm:grid-cols-3">
            {contributions.map((point, index) => (
              <li key={point}>
                <BlurFade delay={index * 0.1}>
                  <span className="text-3xl font-bold text-secondary">{twoDigits(index + 1)}</span>
                  <p className="mt-2 text-white/85">{point}</p>
                </BlurFade>
              </li>
            ))}
          </ol>
        </div>
      )}
    </article>
  )
}

/* ---------------------------------------------------------------- Co-founders */

interface FounderProfileProps {
  founder: Founder
  /** Their place in the list, shown large and faint behind the text, e.g. "02". */
  number: number
  /** Portrait on the right instead of the left, so the profiles alternate. */
  reverse?: boolean
}

/** A co-founder in an open layout: portrait on one side, their story on the other, each sliding in from its side. */
function FounderProfile({ founder, number, reverse = false }: FounderProfileProps) {
  const { name, role, years, quote, biography, contributions } = founder

  return (
    <article className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
      <BlurFade
        direction={reverse ? 'left' : 'right'}
        offset={32}
        className={cn('w-56 sm:w-64 lg:col-span-5 lg:w-auto', reverse && 'lg:order-2')}
      >
        <Portrait founder={founder} />
      </BlurFade>

      <div className={cn('lg:col-span-7', reverse && 'lg:order-1')}>
        {/* Their number, large and pale, with a short rule leading to their role. */}
        <BlurFade className="flex items-center gap-4">
          <span aria-hidden className="text-5xl font-bold leading-none text-primary/15">
            {twoDigits(number)}
          </span>
          <span aria-hidden className="h-px w-10 bg-primary/40" />
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">{role}</p>
        </BlurFade>
        <h3 className="mt-3 text-3xl sm:text-4xl">
          <TextReveal text={name} delay={0.05} />
        </h3>
        {years && (
          <BlurFade delay={0.15}>
            <p className="mt-1 text-sm font-medium">{years}</p>
          </BlurFade>
        )}

        <BlurFade delay={0.2}>
          <blockquote className="mt-6 border-l-4 border-primary pl-5">
            <p className="text-xl font-medium italic leading-snug text-heading sm:text-2xl">“{quote}”</p>
          </blockquote>

          <div className="mt-6 space-y-3">
            {biography.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </BlurFade>

        {contributions && contributions.length > 0 && (
          <ul className="mt-6 space-y-2.5">
            {contributions.map((point, index) => (
              <li key={point}>
                <BlurFade delay={0.25 + index * 0.08} className="flex gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs text-primary">
                    <FiCheck aria-hidden />
                  </span>
                  <span className="text-heading">{point}</span>
                </BlurFade>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}

/* ---------------------------------------------------------------- Timeline */

/**
 * The college's history. A line runs down the middle (down the left on phones) and fills with colour as it
 * scrolls through the window (scroll-draw in index.css); the milestones alternate sides and slide in.
 */
function Timeline({ milestones }: { milestones: Milestone[] }) {
  return (
    <section aria-labelledby="journey-title">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Since 1982</p>
        <h3 id="journey-title" className="mt-2 text-3xl sm:text-4xl">
          <TextReveal text="Our journey" />
        </h3>
      </div>

      <ol className="relative mt-12 space-y-10 md:space-y-14">
        {/* The grey track, and the coloured line that draws over it. */}
        <span aria-hidden className="absolute bottom-0 left-[0.6rem] top-0 w-0.5 bg-line md:left-1/2 md:-translate-x-1/2" />
        <span
          aria-hidden
          className="absolute bottom-0 left-[0.6rem] top-0 w-0.5 bg-linear-to-b from-primary to-secondary scroll-draw md:left-1/2 md:-translate-x-1/2"
        />

        {milestones.map((milestone, index) => {
          const onRight = index % 2 === 1
          return (
            <li key={milestone.id} className="relative pl-10 md:grid md:grid-cols-2 md:gap-16 md:pl-0">
              {/* The dot on the line. */}
              <span
                aria-hidden
                className="absolute left-0 top-1.5 h-5 w-5 rounded-full border-4 border-white bg-primary shadow ring-2 ring-primary/25 md:left-1/2 md:-translate-x-1/2"
              />
              <BlurFade
                direction={onRight ? 'left' : 'right'}
                offset={28}
                className={cn(onRight ? 'md:col-start-2' : 'md:text-right')}
              >
                <p className="bg-linear-to-r from-primary to-secondary bg-clip-text text-3xl font-bold leading-none text-transparent">
                  {milestone.year}
                </p>
                <h4 className="mt-2 text-lg">{milestone.title}</h4>
                {milestone.description && <p className="mt-1">{milestone.description}</p>}
              </BlurFade>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
