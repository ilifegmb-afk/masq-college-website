import { RiDoubleQuotesL } from 'react-icons/ri'
import { Avatar, BlurFade, Container, ScrollMarquee, SectionHeading } from '@/components/ui'
import { initialsOf } from '@/lib'
import type { NotableAlumnus } from '@/types/alumni'

interface NotableAlumniProps {
  people: NotableAlumnus[]
  description: string
}

/**
 * Notable alumni as one full-width row of wide cards that drifts sideways without end (see ScrollMarquee, the
 * same row as the home page's events). It stops while the mouse is on it, so the words can be read; with reduced motion
 * it holds still and scrolls by hand.
 */
export function NotableAlumni({ people, description }: NotableAlumniProps) {
  if (people.length === 0) return null

  return (
    <section id="notable" className="relative isolate scroll-mt-20 overflow-clip bg-surface py-16 lg:py-24">
      {/* A very large, pale quotation mark behind the heading. */}
      <RiDoubleQuotesL aria-hidden className="pointer-events-none absolute -top-10 right-[4%] -z-10 text-[22rem] text-primary/[0.04]" />

      <Container>
        <SectionHeading intro={{ title: 'Notable Alumni', highlight: 'Notable', description }} />
      </Container>

      <BlurFade delay={0.1} className="[mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
        {/* Padding above and below leaves room for the cards to lift and cast their shadow. */}
        <ScrollMarquee itemCount={people.length} minItemsPerSet={8} loopSeconds={70} className="pt-4 pb-10">
          {(copy) =>
            people.map((person) => (
              // Only the first copy is for screen readers; the rest repeat it for the loop. The space between cards is
              // padding on each card's right (see ScrollMarquee).
              // On phones a narrower card, so the next one shows beside it.
              <li key={`${copy}-${person.id}`} aria-hidden={copy > 0 || undefined} className="w-66 shrink-0 pr-4 sm:w-xl sm:pr-6">
                <AlumnusCard person={person} />
              </li>
            ))
          }
        </ScrollMarquee>
      </BlurFade>
    </section>
  )
}

/**
 * One former student, as a wide card: the portrait down the left side and beside it their words, then their name (in
 * the brand gradient), achievement and batch. On phones the card is compact: no tall photo, but a small round one
 * beside the name. On hover the card lifts, a line in the brand colours draws along its top and the photo zooms in a
 * little.
 */
function AlumnusCard({ person }: { person: NotableAlumnus }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_12px_30px_-18px_rgb(47_87_239/0.35)] ring-1 ring-line transition-[translate,box-shadow] duration-500 ease-smooth hover:-translate-y-2 hover:shadow-[0_26px_44px_-20px_rgb(47_87_239/0.55)] motion-reduce:hover:translate-y-0 sm:min-h-80 sm:flex-row">
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 z-10 h-1 origin-left scale-x-0 bg-linear-to-r from-primary to-secondary transition-transform duration-500 ease-smooth group-hover:scale-x-100"
      />

      <div className="relative hidden w-56 shrink-0 overflow-hidden bg-surface sm:block">
        {person.photoUrl ? (
          <img
            src={person.photoUrl}
            alt={person.name}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover object-[50%_25%] transition-transform duration-700 ease-smooth group-hover:scale-105"
          />
        ) : (
          <span aria-hidden className="absolute inset-0 grid place-items-center bg-linear-to-br from-primary to-secondary text-6xl font-semibold text-white">
            {initialsOf(person.name)}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <RiDoubleQuotesL aria-hidden className="shrink-0 text-3xl text-secondary sm:text-4xl" />
        {person.quote && (
          <blockquote className="mt-2 mb-4 text-sm leading-relaxed text-heading sm:mt-3 sm:mb-5 sm:text-base">{person.quote}</blockquote>
        )}

        <div className="mt-auto flex items-center gap-3 border-t border-line pt-4">
          {/* Phones only: the photo is not down the side there. */}
          <span className="sm:hidden">
            <Avatar name={person.name} photoUrl={person.photoUrl} size="sm" />
          </span>
          <div className="min-w-0">
            {/* The name in the Login button's gradient; w-fit so the gradient spans the name, not the whole card. */}
            <h3 className="w-fit bg-linear-to-r from-primary to-secondary bg-clip-text text-base text-transparent sm:text-lg">
              {person.name}
            </h3>
            {/* Plain grey, so the name above is the one thing in colour. */}
            <p className="text-xs font-medium text-body sm:text-sm">{person.achievement}</p>
            <p className="mt-1 text-xs">{person.batch}</p>
          </div>
        </div>
      </div>
    </article>
  )
}
