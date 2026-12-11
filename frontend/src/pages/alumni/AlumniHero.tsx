import { FiArrowRight } from 'react-icons/fi'
import { BlurFade, ButtonLink, Container, HighlightedTitle } from '@/components/ui'
import type { AlumniChapter, AlumniHero as AlumniHeroContent } from '@/types/alumni'
import { AlumniGlobe } from './AlumniGlobe'

interface AlumniHeroProps {
  hero: AlumniHeroContent
  chapters: AlumniChapter[]
}

/**
 * The top of the Alumni page, on a soft blue and violet wash: a small label, the title, a few lines about the network,
 * Register and Events buttons, and four figures (members, chapters, countries, year founded). On the right, a slowly
 * turning globe with the college and every chapter marked on it (see AlumniGlobe), with a small key below. The
 * chapter and country counts come from the chapters list, so they never disagree with the Chapters section.
 */
export function AlumniHero({ hero, chapters }: AlumniHeroProps) {
  const countries = new Set(chapters.map((chapter) => chapter.country)).size
  const stats = [
    { value: hero.members, label: 'Alumni members' },
    { value: String(chapters.length), label: 'Chapters' },
    { value: String(countries), label: 'Countries' },
    { value: hero.founded, label: 'Founded' },
  ]

  return (
    <section id="top" className="events-surface relative isolate scroll-mt-20 overflow-hidden">
      <div
        aria-hidden
        className="dot-pattern absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_60%)]"
      />

      <Container className="grid items-center gap-14 py-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16 lg:py-20">
        <div>
          <BlurFade inView={false}>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold tracking-[0.14em] text-primary uppercase shadow-sm ring-1 ring-line">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-linear-to-r from-primary to-secondary" />
              {hero.eyebrow}
            </p>
          </BlurFade>

          <h1 className="mt-5 text-4xl leading-[1.1] tracking-tight sm:text-5xl xl:text-6xl">
            <HighlightedTitle text={hero.title} highlight={hero.highlight} inView={false} />
          </h1>

          <BlurFade inView={false} delay={0.3}>
            <p className="mt-6 max-w-xl text-lg">{hero.description}</p>
          </BlurFade>

          <BlurFade inView={false} delay={0.4} className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="#register">
              Register as alumni
              <FiArrowRight aria-hidden />
            </ButtonLink>
            <ButtonLink href="#events" variant="outline">
              Alumni events
            </ButtonLink>
          </BlurFade>

          <BlurFade inView={false} delay={0.5}>
            <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-8 sm:grid-cols-4">
              {stats.map(({ value, label }) => (
                // The figure is shown above its label, but comes after it for screen readers (a term, then its value).
                <div key={label} className="flex flex-col-reverse gap-1">
                  <dt className="text-sm">{label}</dt>
                  <dd className="text-3xl font-bold tracking-tight text-heading">{value}</dd>
                </div>
              ))}
            </dl>
          </BlurFade>
        </div>

        <BlurFade inView={false} delay={0.2} className="relative mx-auto w-full max-w-md sm:max-w-lg lg:max-w-none">
          {/* A soft blue light behind the globe. */}
          <div aria-hidden className="absolute inset-[14%] -z-10 rounded-full bg-primary/15 blur-3xl" />
          <AlumniGlobe campus={hero.campusLocation} chapters={chapters} />
          <ul className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            <li className="flex items-center gap-2">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-primary/15" />
              Our campus
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-secondary ring-4 ring-secondary/15" />
              Alumni chapters
            </li>
          </ul>
        </BlurFade>
      </Container>
    </section>
  )
}
