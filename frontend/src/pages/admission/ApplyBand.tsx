import { FiArrowRight } from 'react-icons/fi'
import { AppLink, BlurFade, Container, TextReveal } from '@/components/ui'
import type { AdmissionLanding } from '@/types/admissions'
import { ApplyButton } from './ApplyButton'

/** Pages of the college website with the details applicants ask about most. */
const detailLinks = [
  { label: 'Admission guidance', href: '/admissions' },
  { label: 'Fee structure', href: '/admissions/fees' },
  { label: 'Eligibility criteria', href: '/admissions/eligibility' },
]

/**
 * The closing band, on the deep navy of the site's side menus with the year written very large and pale behind it:
 * a short call to apply, a large Apply Now button and links to the detailed admission pages.
 */
export function ApplyBand({ session, closing, applyUrl }: Pick<AdmissionLanding, 'session' | 'closing' | 'applyUrl'>) {
  return (
    <section id="apply" className="side-nav-surface relative isolate overflow-hidden py-20 text-center lg:py-28">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 text-[22vw] leading-none font-extrabold tracking-tighter text-white/[0.04] select-none lg:text-[16rem]"
      >
        {session}
      </span>

      <Container className="max-w-3xl">
        <BlurFade>
          <p className="text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">Admissions {session}</p>
        </BlurFade>
        <h2 className="mt-4 text-4xl text-white sm:text-5xl">
          <TextReveal text={closing.title} />
        </h2>
        <BlurFade delay={0.2}>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/80">{closing.description}</p>
        </BlurFade>

        <BlurFade delay={0.3} className="mt-10 flex justify-center">
          <ApplyButton href={applyUrl} size="lg" className="ring-1 ring-white/25" />
        </BlurFade>

        <BlurFade delay={0.4}>
          <ul className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm">
            {detailLinks.map((link) => (
              <li key={link.href}>
                <AppLink href={link.href} className="group inline-flex items-center gap-1.5 font-medium text-white/80 transition-colors hover:text-white">
                  {link.label}
                  <FiArrowRight aria-hidden className="transition-transform group-hover:translate-x-1" />
                </AppLink>
              </li>
            ))}
          </ul>
        </BlurFade>
      </Container>
    </section>
  )
}
