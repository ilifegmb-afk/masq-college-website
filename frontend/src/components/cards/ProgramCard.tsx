import { FiArrowRight } from 'react-icons/fi'
import { AppLink } from '@/components/ui'
import type { Program } from '@/types/home'

interface ProgramCardProps {
  program: Program
  /** Position in the list, shown as "01 / 03". */
  index: number
  total: number
  ctaLabel?: string
}

const twoDigits = (n: number) => String(n).padStart(2, '0')

/** A wide card: the programme's photo beside its number, name, summary and link. */
export function ProgramCard({ program, index, total, ctaLabel = 'View programme' }: ProgramCardProps) {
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

      <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:p-12">
        <span aria-hidden className="text-sm font-semibold tracking-widest text-primary">
          {twoDigits(index + 1)} / {twoDigits(total)}
        </span>
        <div>
          <h3 className="text-2xl sm:text-3xl lg:text-4xl">{program.title}</h3>
          {program.description && <p className="mt-4">{program.description}</p>}
          <span className="mt-6 inline-flex items-center gap-2 font-semibold text-primary transition-colors group-hover:text-secondary">
            {ctaLabel}
            <FiArrowRight aria-hidden className="transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </AppLink>
  )
}
