import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi'
import { LuSend } from 'react-icons/lu'
import { AvatarCircles, BlurFade, Rating, Section, SectionHeading } from '@/components/ui'
import { useInView, usePrefersReducedMotion } from '@/hooks'
import { cn, easeSmooth, initialsOf } from '@/lib'
import type { LinkItem, SectionIntro } from '@/types/common'
import type { Testimonial } from '@/types/home'

/** How many people the home page shows; the rest are counted in the "+N" link. */
const SHOWN = 6
/** How many faces lead the "+N more" stack (taken from the people shown, who have photos). */
const STACK_FACES = 4
/** People not chosen are a little faded towards white (the photo only, so every ring stays bright). */
const faded = 'opacity-60 grayscale-[40%] group-hover:opacity-100 group-hover:grayscale-0'

interface TestimonialsSectionProps {
  intro: SectionIntro
  items: Testimonial[]
  /** Where the "+N more" faces lead, e.g. the alumni page. */
  allLink: LinkItem
}

/**
 * What students, parents and alumni say: the chosen person's quote in a card beside a grid of round photos, each
 * inside a gradient ring like the Login button. The grid shows four people in the first row and two in the second;
 * when there are more than six, the rest of the second row holds a stack of faces ending in "+N" that leads to the
 * alumni page.
 */
export function TestimonialsSection({ intro, items, allLink }: TestimonialsSectionProps) {
  const baseId = useId()
  const shown = items.slice(0, SHOWN)
  const rest = items.slice(SHOWN)
  const [activeId, setActiveId] = useState(shown[0]?.id)
  const active = shown.find((item) => item.id === activeId) ?? shown[0]
  const activeIndex = Math.max(0, shown.indexOf(active))

  if (!active) return null

  return (
    <Section id="testimonials">
      {/* Stacked (phones, tablets): the title, then the faces, then the quote. Side by side (wide screens): the quote
          card moves to the left. */}
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:items-stretch">
        {/* The heading and the faces in one column. On wide screens it is as tall as the quote card: the padding matches
            the room around the card, so the title starts at its top edge and the faces end at its bottom edge. */}
        <BlurFade delay={0.1} className="flex flex-col lg:justify-between lg:gap-6 lg:pt-10 lg:pb-3">
          <div className="relative">
            <SectionHeading intro={intro} align="center" className="lg:mb-0" />
            <PaperPlane />
          </div>

          {/* Four people in the first row, two in the second, and the "+N more" link in the second row's last two
              places. The tab list adds no box of its own (contents), so its buttons and the link share one grid. */}
          <div className="grid grid-cols-4 gap-3 sm:gap-5">
            <div role="tablist" aria-label="Testimonials" className="contents">
              {shown.map((item) => {
                const selected = item.id === active.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    id={`${baseId}-${item.id}-tab`}
                    aria-selected={selected}
                    aria-controls={`${baseId}-panel`}
                    aria-label={item.name}
                    onClick={() => setActiveId(item.id)}
                    className={cn(
                      // The gradient ring: the button is the gradient, the photo sits inside it with a thin white gap.
                      'group rounded-full bg-linear-to-r from-primary to-secondary p-[3px] transition duration-300 ease-smooth',
                      selected ? 'scale-105 shadow-lg shadow-primary/30' : 'hover:scale-105',
                    )}
                  >
                    <span className="block overflow-hidden rounded-full border-[3px] border-white bg-white">
                      {item.avatarUrl ? (
                        <img
                          src={item.avatarUrl}
                          alt=""
                          loading="lazy"
                          className={cn('aspect-square w-full object-cover transition duration-300', !selected && faded)}
                        />
                      ) : (
                        <span
                          className={cn(
                            'grid aspect-square w-full place-items-center bg-linear-to-br from-primary to-secondary text-2xl font-semibold text-white transition duration-300',
                            !selected && faded,
                          )}
                        >
                          {initialsOf(item.name)}
                        </span>
                      )}
                    </span>
                  </button>
                )
              })}
            </div>

            {rest.length > 0 && (
              <div className="col-span-2 flex items-center justify-center">
                <AvatarCircles
                  layout="stacked"
                  people={shown.slice(0, STACK_FACES).map((item) => ({ name: item.name, photoUrl: item.avatarUrl }))}
                  more={rest.length}
                  href={allLink.href}
                  label={allLink.label}
                />
              </div>
            )}
          </div>
        </BlurFade>

        <BlurFade className="lg:order-first">
          <QuoteCard
            item={active}
            all={shown}
            index={activeIndex}
            panelId={`${baseId}-panel`}
            labelledBy={`${baseId}-${active.id}-tab`}
            onStep={(step) => setActiveId(shown[(activeIndex + step + shown.length) % shown.length].id)}
          />
        </BlurFade>
      </div>
    </Section>
  )
}

/** The plane's path, in pixels of its 112 x 72 box: along the bottom, once round a loop, then up and away. */
const FLIGHT = 'M4 62C30 66 62 54 60 36C58 22 40 24 42 38C45 54 76 40 98 14'

/**
 * A paper plane to the right of the title. When it first scrolls into view it flies a loop-the-loop, drawing its dashed
 * trail behind it; from then on it hovers at the end of the trail, bobbing and tipping as if riding the wind, while the
 * dashes stream backwards. Left out where the column is too narrow to have room beside the title.
 */
function PaperPlane() {
  const maskId = useId()
  const reducedMotion = usePrefersReducedMotion()
  const { ref, inView } = useInView<HTMLSpanElement>()
  const [arrived, setArrived] = useState(false)
  const flying = inView || reducedMotion
  const flight = { duration: reducedMotion ? 0 : 2.4, ease: 'easeInOut' } as const
  const hover = { duration: 2.6, repeat: Infinity, ease: 'easeInOut' } as const

  return (
    <span
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute -top-6 -right-2 hidden h-[72px] w-28 sm:block lg:hidden xl:block"
    >
      <svg viewBox="0 0 112 72" fill="none" className="absolute inset-0 h-full w-full text-secondary/60">
        {/* The dashed trail shows only as far as the plane has flown: this mask is drawn along with it. */}
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="112" height="72">
          <motion.path
            d={FLIGHT}
            stroke="white"
            strokeWidth="6"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: flying ? 1 : 0 }}
            transition={flight}
          />
        </mask>
        <motion.path
          d={FLIGHT}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="4 5"
          mask={`url(#${maskId})`}
          // One dash and gap (9px) at a time, so the loop has no visible jump.
          animate={arrived && !reducedMotion ? { strokeDashoffset: [0, 9] } : undefined}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
        />
      </svg>
      <motion.span
        style={{ offsetPath: `path('${FLIGHT}')`, offsetRotate: 'auto' }}
        initial={{ offsetDistance: '0%', opacity: 0 }}
        animate={flying ? { offsetDistance: '100%', opacity: 1 } : undefined}
        transition={{ ...flight, opacity: { duration: 0.2 } }}
        onAnimationComplete={() => setArrived(true)}
        className="absolute top-0 left-0"
      >
        {/* The icon points up and to the right; turned to point along the path. */}
        <motion.span
          animate={arrived && !reducedMotion ? { y: [0, -5, 0, 3, 0], rotate: [0, -10, 0, 6, 0] } : undefined}
          transition={hover}
          className="block"
        >
          <LuSend className="rotate-45 text-2xl text-primary" />
        </motion.span>
      </motion.span>
    </span>
  )
}

interface QuoteCardProps {
  item: Testimonial
  /** Everyone who can be shown; the card is sized to the longest of their quotes. */
  all: Testimonial[]
  /** Position of `item` among the people shown (the cards behind lean one way or the other by it). */
  index: number
  panelId: string
  labelledBy: string
  /** Moves to the previous (-1) or next (+1) person. */
  onStep: (step: -1 | 1) => void
}

/**
 * The chosen person's words on the top card of a small stack: two tilted cards in soft brand tints peek out behind
 * it and shift a little whenever the person changes. The top card has a thin brand-gradient border, a faint tint and
 * dots, and a large gradient quote mark; the person's photo sits in a gradient ring across its top edge, with their
 * name, a tag saying "Alumnus" or "Alumna" and their course and year just below it, and the rating beside them. Below the quote: previous / next buttons. Choosing another person
 * fades the current quote away and brings theirs in.
 */
function QuoteBody({ item }: { item: Testimonial }) {
  return (
    <>
      <blockquote className="mt-4 text-xl leading-relaxed text-heading sm:text-2xl">
        <span className="bg-linear-to-r from-primary to-secondary bg-clip-text font-serif text-3xl leading-none text-transparent">
          &ldquo;
        </span>
        {item.quote}
        <span className="bg-linear-to-r from-primary to-secondary bg-clip-text font-serif text-3xl leading-none text-transparent">
          &rdquo;
        </span>
      </blockquote>
    </>
  )
}

function QuoteCard({ item, all, index, panelId, labelledBy, onStep }: QuoteCardProps) {
  // The cards behind lean one way for even positions and the other way for odd ones, so they shift on each change.
  const lean = index % 2 === 0 ? 1 : -1
  const swap = { opacity: 0, transform: 'translateY(10px)' }

  return (
    <div className="relative pt-10 pb-3 sm:px-2">
      {/* The cards behind. */}
      <motion.div
        aria-hidden
        initial={false}
        animate={{ transform: `rotate(${4 * lean}deg)` }}
        transition={{ duration: 0.6, ease: easeSmooth }}
        className="absolute inset-x-8 top-16 bottom-0 rounded-2xl bg-linear-to-br from-primary/25 to-secondary/30"
      />
      <motion.div
        aria-hidden
        initial={false}
        animate={{ transform: `rotate(${-2 * lean}deg)` }}
        transition={{ duration: 0.6, ease: easeSmooth }}
        className="absolute inset-x-4 top-12 bottom-1.5 rounded-2xl bg-white shadow-sm ring-1 ring-line"
      />

      {/* The top card: a 1px brand-gradient border around a white card. */}
      <div
        role="tabpanel"
        id={panelId}
        aria-labelledby={labelledBy}
        className="relative rounded-2xl bg-linear-to-br from-primary to-secondary p-px shadow-xl shadow-primary/15"
      >
        <div className="relative isolate overflow-hidden rounded-[15px] bg-white px-7 pt-12 pb-7 sm:px-10">
          <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-br from-primary/4 via-white to-secondary/6" />
          <div
            aria-hidden
            className="dot-pattern absolute inset-0 -z-10 [mask-image:radial-gradient(circle_at_top_right,black,transparent_40%)]"
          />
          <span
            aria-hidden
            className="absolute -top-4 right-6 -z-10 bg-linear-to-br from-primary to-secondary bg-clip-text font-serif text-[9rem] leading-none text-transparent opacity-20"
          >
            &ldquo;
          </span>

          {/* Under the photo: the person's name and role, with the rating on the right. */}
          <div className="flex items-start justify-between gap-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={item.id}
                initial={swap}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                exit={{ opacity: 0, transform: 'translateY(-10px)' }}
                transition={{ duration: 0.3, ease: easeSmooth }}
                className="min-w-0"
              >
                <p className="font-semibold text-heading">{item.name}</p>
                <p className="mt-1.5 inline-block rounded-full bg-primary/8 px-3 py-1 text-xs font-medium text-primary">{item.role}</p>
                {item.details && <p className="mt-1.5 text-xs text-body">{item.details}</p>}
              </motion.div>
            </AnimatePresence>
            <Rating value={item.rating} />
          </div>

          {/* Fixed height: every quote is laid out invisibly in the same grid cell, so the card is always as tall as
              the longest one and does not grow or shrink when the person changes. */}
          <div className="grid">
            {all.map((other) => (
              <div key={other.id} aria-hidden className="invisible col-start-1 row-start-1">
                <QuoteBody item={other} />
              </div>
            ))}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={item.id}
                initial={swap}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                exit={{ opacity: 0, transform: 'translateY(-10px)' }}
                transition={{ duration: 0.3, ease: easeSmooth }}
                className="col-start-1 row-start-1"
              >
                <QuoteBody item={item} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-7 flex items-center justify-end gap-4 border-t border-line pt-5">
            <div className="flex gap-2">
              {([-1, 1] as const).map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => onStep(step)}
                  aria-label={step < 0 ? 'Previous review' : 'Next review'}
                  className="grid h-10 w-10 place-items-center rounded-full border border-line text-heading transition-colors hover:border-transparent hover:bg-linear-to-r hover:from-primary hover:to-secondary hover:text-white"
                >
                  {step < 0 ? <FiArrowLeft aria-hidden /> : <FiArrowRight aria-hidden />}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* The photo, in a gradient ring across the top card's top edge. */}
      <div className="absolute left-10 top-10 z-10 -translate-y-1/2 rounded-full bg-linear-to-r from-primary to-secondary p-[3px] shadow-lg shadow-primary/25 sm:left-12">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={item.id}
            initial={{ opacity: 0, transform: 'scale(0.85)' }}
            animate={{ opacity: 1, transform: 'scale(1)' }}
            exit={{ opacity: 0, transform: 'scale(0.85)' }}
            transition={{ duration: 0.25, ease: easeSmooth }}
            className="block h-16 w-16 overflow-hidden rounded-full border-[3px] border-white bg-white"
          >
            {item.avatarUrl ? (
              <img src={item.avatarUrl} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            ) : (
              <span className="grid h-full w-full place-items-center bg-linear-to-br from-primary to-secondary text-lg font-semibold text-white">
                {initialsOf(item.name)}
              </span>
            )}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  )
}
