import { FiArrowRight } from 'react-icons/fi'
import { AppLink } from '@/components/ui'
import type { Program } from '@/types/home'

interface ProgramCardProps {
  program: Program
  /** Link text when the card has no `ctaLabel` of its own. */
  ctaLabel?: string
}

/** A wide card: a photo beside the card's label (e.g. "Principal's Desk"), title, summary and link. */
export function ProgramCard({ program, ctaLabel = 'Read more' }: ProgramCardProps) {
  return (
    <AppLink
      href={program.href}
      className="group grid overflow-hidden rounded-3xl border border-line bg-white shadow-xl md:h-104 md:grid-cols-2"
    >
      <div className="h-52 overflow-hidden sm:h-64 md:h-full">
        <img
          src={program.imageUrl}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-105"
        />
      </div>

      <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
        {program.label && (
          <p className="mb-4 flex items-center gap-3 text-sm font-semibold uppercase tracking-widest text-primary">
            <span aria-hidden className="h-px w-8 bg-primary" />
            {program.label}
          </p>
        )}
        <div>
          <h3 className="text-2xl sm:text-3xl lg:text-4xl">{program.title}</h3>
          {program.description && <p className="mt-4">{program.description}</p>}
          <span className="mt-6 inline-flex items-center gap-2 font-semibold text-primary transition-colors group-hover:text-secondary">
            {program.ctaLabel ?? ctaLabel}
            <FiArrowRight aria-hidden className="transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </AppLink>
  )
}
