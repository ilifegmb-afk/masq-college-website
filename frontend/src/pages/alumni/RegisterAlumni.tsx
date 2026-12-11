import { FiCheck } from 'react-icons/fi'
import { BlurFade, Container, TextReveal } from '@/components/ui'
import { useSite } from '@/context/site-context'
import type { AlumniChapter, AlumniRegisterContent } from '@/types/alumni'
import { RegisterForm } from './RegisterForm'

interface RegisterAlumniProps {
  content: AlumniRegisterContent
  chapters: AlumniChapter[]
}

/**
 * The last section, on the deep navy of the site's side menus: why to register and what members get on the left,
 * with the college email for questions, and the registration form on the right.
 */
export function RegisterAlumni({ content, chapters }: RegisterAlumniProps) {
  const { institute } = useSite()

  return (
    <section id="register" className="side-nav-surface scroll-mt-20 py-16 lg:py-24">
      <Container className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
        <div className="text-white/80">
          <BlurFade>
            <p className="text-xs font-semibold tracking-[0.18em] text-white/60 uppercase">Register</p>
          </BlurFade>
          <h2 className="mt-3 text-3xl text-white sm:text-4xl">
            <TextReveal text="Join the alumni network" />
          </h2>
          <BlurFade delay={0.15}>
            <p className="mt-5 text-lg">{content.description}</p>
          </BlurFade>

          <ul className="mt-8 space-y-4">
            {content.benefits.map((benefit, index) => (
              <li key={benefit}>
                <BlurFade delay={0.2 + index * 0.06} className="flex gap-3">
                  <span aria-hidden className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15 text-sm text-white">
                    <FiCheck />
                  </span>
                  {benefit}
                </BlurFade>
              </li>
            ))}
          </ul>

          <BlurFade delay={0.45}>
            <p className="mt-10 border-t border-white/15 pt-6 text-sm">
              Questions? Write to{' '}
              <a href={`mailto:${institute.contact.email}`} className="font-medium text-white underline-offset-4 hover:underline">
                {institute.contact.email}
              </a>
            </p>
          </BlurFade>
        </div>

        <BlurFade delay={0.1}>
          <RegisterForm chapters={chapters} />
        </BlurFade>
      </Container>
    </section>
  )
}
