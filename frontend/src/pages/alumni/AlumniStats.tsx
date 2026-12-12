import { BlurFade, Container } from '@/components/ui'
import { useCountUp, useFormatters, useInView } from '@/hooks'
import type { AlumniChapter, AlumniHero } from '@/types/alumni'
import { AlumniWorldMap } from './AlumniWorldMap'

interface AlumniStatsProps {
  hero: AlumniHero
  chapters: AlumniChapter[]
}

/**
 * The association in four figures (members, chapters, countries, year founded) between the hero and the next section,
 * in front of a faint dotted world map with the college and the chapters marked on it (see AlumniWorldMap). The chapter
 * and country counts come from the chapters list, so they never disagree with the Chapters section.
 */
export function AlumniStats({ hero, chapters }: AlumniStatsProps) {
  const countries = new Set(chapters.map((chapter) => chapter.country)).size
  const stats = [
    { value: hero.members, label: 'Alumni members' },
    { value: String(chapters.length), label: 'Chapters' },
    { value: String(countries), label: 'Countries' },
    { value: hero.founded, label: 'Founded', still: true },
  ]

  return (
    <section aria-label="The association in figures" className="relative isolate overflow-hidden border-y border-line bg-white py-20 lg:py-28">
      <AlumniWorldMap campus={hero.campusLocation} chapters={chapters} className="absolute top-1/2 left-1/2 -z-10 h-full w-full -translate-x-1/2 -translate-y-1/2 max-sm:w-[220%]" />

      <Container>
        <BlurFade>
          <p className="text-center text-xs font-semibold tracking-[0.2em] text-primary uppercase">One family, across the world</p>
          <dl className="mt-10 grid grid-cols-2 gap-y-10 lg:grid-cols-4 lg:divide-x lg:divide-line">
            {stats.map((stat) => (
              <Stat key={stat.label} {...stat} />
            ))}
          </dl>
        </BlurFade>
      </Container>
    </section>
  )
}

interface StatProps {
  /** The figure as written, e.g. "12,000+": the number counts up and anything after it stays. */
  value: string
  label: string
  /** Show the figure as it is, without counting up (a year). */
  still?: boolean
}

function Stat({ value, label, still }: StatProps) {
  const { number } = useFormatters()
  const { ref, inView } = useInView<HTMLDivElement>()
  const [, digits, suffix] = /^([\d,]+)(.*)$/.exec(value) ?? []
  const counts = !still && digits !== undefined
  const countRef = useCountUp(counts ? Number(digits.replaceAll(',', '')) : 0, inView, number)

  return (
    // The figure is shown above its label, but comes after it for screen readers (a term, then its value).
    <div ref={ref} className="flex flex-col-reverse items-center gap-2 px-4 text-center">
      <dt className="text-sm font-medium tracking-wide text-heading/70 uppercase">{label}</dt>
      <dd className="bg-linear-to-r from-primary to-secondary bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl">
        {counts ? (
          <>
            {/* The count is written into this span by useCountUp. */}
            <span ref={countRef} />
            {suffix}
          </>
        ) : (
          value
        )}
      </dd>
    </div>
  )
}
