import { FiCalendar, FiMail, FiPhone } from 'react-icons/fi'
import { BlurFade, Container, SectionHeading } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { toTelHref } from '@/lib'
import type { AdmissionDate, AdmissionStep } from '@/types/admissions'
import { ApplyButton } from './ApplyButton'

interface ApplyStepsProps {
  steps: AdmissionStep[]
  dates: AdmissionDate[]
  applyUrl: string
  description: string
}

/**
 * How to apply: the steps as a numbered timeline whose line draws itself downwards as it scrolls by, and beside it
 * (staying in view on large screens) a card with the important dates, the Apply Now button and the admission office's
 * phone and email.
 */
export function ApplySteps({ steps, dates, applyUrl, description }: ApplyStepsProps) {
  const { institute } = useSite()

  return (
    <section id="how-to-apply" className="events-surface scroll-mt-20 py-16 lg:py-24">
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <div>
          <SectionHeading intro={{ title: 'How to Apply', highlight: 'Apply', description }} />

          <ol>
            {steps.map((step, index) => (
              <li key={step.title} className="relative pb-10 last:pb-0">
                {/* The line down to the next step's circle, drawn as it scrolls into view (see scroll-draw in index.css).
                    One piece per gap, so it stops at the last circle however long the last step's text is; together
                    the pieces make one primary-to-secondary gradient. */}
                {index < steps.length - 1 && (
                  <>
                    <span aria-hidden className="absolute top-12 bottom-0 left-5.75 w-0.5 bg-line" />
                    <span
                      aria-hidden
                      className="scroll-draw absolute top-12 bottom-0 left-5.75 w-0.5"
                      style={{ backgroundImage: stepLineGradient(index, steps.length) }}
                    />
                  </>
                )}
                <BlurFade delay={index * 0.08} className="flex gap-6">
                  <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-lg font-bold text-primary shadow-md ring-2 ring-primary/20">
                    {index + 1}
                  </span>
                  <div className="pt-2">
                    <h3 className="text-xl">{step.title}</h3>
                    <p className="mt-1.5">{step.description}</p>
                  </div>
                </BlurFade>
              </li>
            ))}
          </ol>
        </div>

        <BlurFade delay={0.15} className="lg:sticky lg:top-28 lg:self-start">
          <aside aria-labelledby="admission-dates" className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-line sm:p-8">
            <h3 id="admission-dates" className="flex items-center gap-2.5 text-xl">
              <FiCalendar aria-hidden className="text-primary" />
              Important dates
            </h3>
            <dl className="mt-4 divide-y divide-line">
              {dates.map((date) => (
                <div key={date.label} className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-sm">{date.label}</dt>
                  <dd className="text-right text-sm font-semibold text-heading">{date.value}</dd>
                </div>
              ))}
            </dl>

            <ApplyButton href={applyUrl} className="mt-6 w-full" />

            <div className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
              <p className="font-medium text-heading">Need help? Talk to the admission office</p>
              <a href={toTelHref(institute.contact.phone)} className="flex items-center gap-2 transition-colors hover:text-primary">
                <FiPhone aria-hidden className="text-primary" />
                {institute.contact.phone}
              </a>
              <a href={`mailto:${institute.contact.email}`} className="flex items-center gap-2 break-all transition-colors hover:text-primary">
                <FiMail aria-hidden className="shrink-0 text-primary" />
                {institute.contact.email}
              </a>
            </div>
          </aside>
        </BlurFade>
      </Container>
    </section>
  )
}

/** The piece of the primary-to-secondary gradient that runs from step `index` to the next one. */
function stepLineGradient(index: number, count: number) {
  const at = (step: number) => `color-mix(in oklab, var(--color-secondary) ${Math.round((step / (count - 1)) * 100)}%, var(--color-primary))`
  return `linear-gradient(to bottom, ${at(index)}, ${at(index + 1)})`
}
