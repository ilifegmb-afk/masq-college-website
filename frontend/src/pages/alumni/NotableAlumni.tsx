import { RiDoubleQuotesL } from 'react-icons/ri'
import { BlurFade, Container, ScrollMarquee, SectionHeading } from '@/components/ui'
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
              <li key={`${copy}-${person.id}`} aria-hidden={copy > 0 || undefined} className="w-[19.5rem] shrink-0 pr-6 sm:w-[36rem]">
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
 * One former student, as a wide card: the portrait down the left side (on top on phones), and beside it their words,
 * then their name, achievement and batch. On hover the card lifts, a line in the brand colours draws along its top and
 * the photo zooms in a little.
 */
function AlumnusCard({ person }: { person: NotableAlumnus }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_12px_30px_-18px_rgb(47_87_239/0.35)] ring-1 ring-line transition-[translate,box-shadow] duration-500 ease-smooth hover:-translate-y-2 hover:shadow-[0_26px_44px_-20px_rgb(47_87_239/0.55)] motion-reduce:hover:translate-y-0 sm:min-h-80 sm:flex-row">
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 z-10 h-1 origin-left scale-x-0 bg-linear-to-r from-primary to-secondary transition-transform duration-500 ease-smooth group-hover:scale-x-100"
      />

      <div className="relative aspect-4/3 shrink-0 overflow-hidden bg-surface sm:aspect-auto sm:w-56">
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

      <div className="flex min-w-0 flex-1 flex-col p-6">
        <RiDoubleQuotesL aria-hidden className="shrink-0 text-4xl text-secondary" />
        {person.quote && <blockquote className="mt-3 mb-5 leading-relaxed text-heading">{person.quote}</blockquote>}

        <div className="mt-auto border-t border-line pt-4">
          <h3 className="text-lg transition-colors group-hover:text-primary">{person.name}</h3>
          <p className="text-sm font-medium text-primary">{person.achievement}</p>
          <p className="mt-1 text-xs">{person.batch}</p>
        </div>
      </div>
    </article>
  )
}
