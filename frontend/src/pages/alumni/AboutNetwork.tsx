import { FiCheck } from 'react-icons/fi'
import { Avatar, BlurFade, Container, SectionHeading } from '@/components/ui'
import type { AlumniAbout, AlumniMember } from '@/types/alumni'

interface AboutNetworkProps {
  about: AlumniAbout
  members: AlumniMember[]
  /** The line under "Office Bearers". */
  membersIntro: string
}

/**
 * About the Alumni Network: the story and two short lists (aims, what we do) beside a plain photo, then the office
 * bearers in a row of names with their initials. An open layout on white, with no boxes around the text.
 */
export function AboutNetwork({ about, members, membersIntro }: AboutNetworkProps) {
  return (
    <section id="about" className="scroll-mt-20 py-16 lg:py-24">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading intro={{ title: 'About the Alumni Network', highlight: 'Alumni Network' }} className="mb-6" />
            <BlurFade delay={0.1} className="space-y-4">
              {about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </BlurFade>

            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              <PointList title="Our aims" points={about.aims} delay={0.15} />
              <PointList title="What we do" points={about.activities} delay={0.25} />
            </div>
          </div>

          <BlurFade delay={0.1} direction="left">
            {/* overflow-clip, not hidden, so the scroll zoom follows the page (see scroll-zoom in index.css). */}
            <div className="overflow-clip rounded-2xl shadow-xl">
              <img src={about.image.url} alt={about.image.alt} loading="lazy" className="scroll-zoom aspect-4/3 w-full object-cover" />
            </div>
          </BlurFade>
        </div>

        {members.length > 0 && (
          <div className="mt-16 border-t border-line pt-10 lg:mt-20">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="text-xl">Office Bearers</h3>
              <p className="text-sm">{membersIntro}</p>
            </div>
            <ul className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
              {members.map((member, index) => (
                <li key={member.id}>
                  <BlurFade delay={(index % 4) * 0.08} className="flex items-center gap-4">
                    <Avatar name={member.name} />
                    <div className="min-w-0">
                      <p className="font-semibold text-heading">{member.name}</p>
                      <p className="text-sm font-medium text-primary">{member.role}</p>
                      <p className="text-sm">{member.batch}</p>
                    </div>
                  </BlurFade>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </section>
  )
}

function PointList({ title, points, delay }: { title: string; points: string[]; delay: number }) {
  return (
    <BlurFade delay={delay}>
      <h3 className="text-lg">{title}</h3>
      <ul className="mt-4 space-y-3">
        {points.map((point) => (
          <li key={point} className="flex gap-3 text-[0.95rem]">
            <span aria-hidden className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 text-xs text-primary">
              <FiCheck />
            </span>
            {point}
          </li>
        ))}
      </ul>
    </BlurFade>
  )
}
