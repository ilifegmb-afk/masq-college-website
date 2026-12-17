import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { FiClock, FiUsers } from 'react-icons/fi'
import { ArrowLink, BlurFade, Container, SectionHeading } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { cn, easeSmooth, pillSpring } from '@/lib'
import type { AdmissionCourse } from '@/types/admissions'

// The course cards rise into place one after another each time a tab is chosen.
const list: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.04 } } }
const card: Variants = {
  hidden: { opacity: 0, y: 14 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.4, ease: easeSmooth } },
}

interface CourseSummary {
  name: string
  durationYears: number
  /** Seats in every department that teaches it (Aided and Self-Finance together). */
  seats: number
}

/** One card per course name: a course taught by both an Aided and a Self-Finance department is listed once. */
function summarise(courses: AdmissionCourse[]): CourseSummary[] {
  const byName = new Map<string, CourseSummary>()
  for (const course of courses) {
    const seen = byName.get(course.name)
    if (seen) seen.seats += course.intake ?? 0
    else byName.set(course.name, { name: course.name, durationYears: course.durationYears, seats: course.intake ?? 0 })
  }
  return [...byName.values()]
}

interface ProgrammesOfferedProps {
  courses: AdmissionCourse[]
  description: string
}

/**
 * The courses open for admission, one tab per degree (UG, PG, Research); a highlight slides to the chosen tab and the
 * course cards rise in. Each card gives the course, its length and its seats. Links below lead to the fees,
 * eligibility and instructions pages.
 */
export function ProgrammesOffered({ courses, description }: ProgrammesOfferedProps) {
  const { degrees } = useSite()
  const groups = degrees
    .map((degree) => ({ degree, courses: summarise(courses.filter((course) => course.degree.id === degree.id)) }))
    .filter((group) => group.courses.length > 0)
  const [degreeId, setDegreeId] = useState(groups[0]?.degree.id)
  const group = groups.find((item) => item.degree.id === degreeId) ?? groups[0]

  if (!group) return null

  return (
    <section id="programmes" className="scroll-mt-20 py-16 lg:py-24">
      <Container>
        <SectionHeading intro={{ title: 'Programmes Open for Admission', highlight: 'Programmes', description }} />

        <BlurFade>
          <div role="group" aria-label="Choose a level" className="isolate inline-flex gap-1 rounded-full bg-surface p-1.5 ring-1 ring-line">
            {groups.map(({ degree, courses: items }) => {
              const active = degree.id === group.degree.id
              return (
                <button
                  key={degree.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDegreeId(degree.id)}
                  className={cn(
                    'relative rounded-full px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                    active ? 'text-white' : 'text-heading hover:text-primary',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="programme-tab"
                      transition={pillSpring}
                      className="absolute inset-0 z-1 rounded-full bg-linear-to-r from-primary to-secondary shadow-md shadow-primary/30"
                    />
                  )}
                  {/* Phones show the short form (UG, PG...) so the three tabs stay on one line. */}
                  <span className="relative z-2">
                    <span aria-hidden className="sm:hidden">{degree.code}</span>
                    <span className="max-sm:sr-only">{degree.name}</span>
                    <span className={cn('ml-2 rounded-full px-2 py-0.5 text-xs', active ? 'bg-white/20' : 'bg-white text-body')}>{items.length}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </BlurFade>

        <AnimatePresence mode="wait" initial={false}>
          <motion.ul
            key={group.degree.id}
            variants={list}
            initial="hidden"
            animate="shown"
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {group.courses.map((course) => (
              <motion.li
                key={course.name}
                variants={card}
                className="group flex items-center justify-between gap-4 rounded-2xl bg-white p-5 ring-1 ring-line transition-[box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10 hover:ring-primary/30"
              >
                <div className="min-w-0">
                  <h3 className="text-base leading-snug transition-colors group-hover:text-primary">{course.name}</h3>
                  <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <span className="flex items-center gap-1.5">
                      <FiClock aria-hidden className="text-primary" />
                      {course.durationYears} {course.durationYears === 1 ? 'year' : 'years'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FiUsers aria-hidden className="text-primary" />
                      {course.seats} seats
                    </span>
                  </p>
                </div>
              </motion.li>
            ))}
          </motion.ul>
        </AnimatePresence>

        <BlurFade delay={0.1} className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
          <ArrowLink href="/admissions/fees">Fee structure</ArrowLink>
          <ArrowLink href="/admissions/eligibility">Eligibility criteria</ArrowLink>
          <ArrowLink href="/admissions/instructions">General instructions</ArrowLink>
        </BlurFade>
      </Container>
    </section>
  )
}
