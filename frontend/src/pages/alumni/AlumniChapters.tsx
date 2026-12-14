import { FiMail, FiMapPin } from 'react-icons/fi'
import { AppLink, Avatar, BlurFade, Container, SectionHeading } from '@/components/ui'
import type { AlumniChapter } from '@/types/alumni'
import { chapterHref } from './chapterHref'

interface AlumniChaptersProps {
  chapters: AlumniChapter[]
  description: string
}

/** The alumni chapters as cards with a photo of each city, three to a row on large screens. */
export function AlumniChapters({ chapters, description }: AlumniChaptersProps) {
  return (
    <section id="chapters" className="scroll-mt-20 py-16 lg:py-24">
      <Container>
        <SectionHeading
          intro={{ title: 'Alumni Chapters', highlight: 'Chapters', description, action: { label: 'Register and join a chapter', href: '#register' } }}
        />

        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {chapters.map((chapter, index) => (
            <li key={chapter.id}>
              <BlurFade delay={(index % 3) * 0.08} className="h-full">
                <ChapterCard chapter={chapter} />
              </BlurFade>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

/**
 * One chapter: a plain photo of the city (it zooms a little on hover) with the year the chapter started on a small,
 * lightly tinted panel; then the country, the chapter's name, and the coordinator with a button to email the chapter.
 * The whole card opens the chapter's page (the name's link covers it), except the email button, which sits above it.
 */
function ChapterCard({ chapter }: { chapter: AlumniChapter }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_10px_30px_-18px_rgb(47_87_239/0.35)] ring-1 ring-line transition-shadow duration-500 ease-smooth hover:shadow-[0_22px_40px_-18px_rgb(47_87_239/0.5)]">
      <div className="relative aspect-16/10 overflow-hidden bg-surface">
        <img
          src={chapter.image.url}
          alt={chapter.image.alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-md bg-heading/40 px-2.5 py-1 text-xs font-medium text-white">
          Since {chapter.since}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-primary uppercase">
          <FiMapPin aria-hidden />
          {chapter.country}
        </p>
        <h3 className="mt-1.5 mb-5 text-lg transition-colors group-hover:text-primary">
          <AppLink
            href={chapterHref(chapter.id)}
            className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary"
          >
            {chapter.name}
          </AppLink>
        </h3>

        <div className="mt-auto flex items-center gap-3 border-t border-line pt-4">
          <Avatar name={chapter.coordinator} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-xs">Coordinator</p>
            <p className="truncate text-sm font-medium text-heading">{chapter.coordinator}</p>
          </div>
          {chapter.email && (
            <a
              href={`mailto:${chapter.email}`}
              aria-label={`Email the ${chapter.name} (${chapter.email})`}
              title={chapter.email}
              className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition-colors hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <FiMail aria-hidden />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
