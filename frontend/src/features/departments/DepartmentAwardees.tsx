import { FiAward } from 'react-icons/fi'
import { LuMedal } from 'react-icons/lu'
import { BlurFade, PanelHeading, Portrait } from '@/components/ui'
import { useDepartmentAwardees } from '@/hooks'
import type { DepartmentDetail, StudentAwardee } from '@/types/academics'
import { EmptyPanel } from './EmptyPanel'

/**
 * The department's student awardees (ranks, medals, prizes), the latest first, as medal cards: each photo hangs from a
 * ribbon in the college colours inside a gold ring, like a medal.
 */
export function DepartmentAwardees({ department }: { department: DepartmentDetail }) {
  const { data, loading } = useDepartmentAwardees(department)
  const awardees = data ?? []

  return (
    <div>
      <PanelHeading
        title="Student Awardees"
        description="Our students honoured for university ranks, medals and prizes."
      />

      {loading && !data ? (
        <p>Loading...</p>
      ) : awardees.length === 0 ? (
        <EmptyPanel>Student awardees will be added soon.</EmptyPanel>
      ) : (
        // Wrapped rows, centred, so a short last row sits in the middle rather than at the left.
        <ul className="flex flex-wrap justify-center gap-5">
          {awardees.map((awardee, index) => (
            <li key={awardee.id} className="w-full sm:w-[calc(50%-0.625rem)] xl:w-[calc((100%-2.5rem)/3)]">
              <BlurFade delay={0.08 * (index % 3)} className="h-full">
                <AwardeeCard awardee={awardee} />
              </BlurFade>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** One awardee: the medal photo, the award, the name, the department and what it was for. */
function AwardeeCard({ awardee }: { awardee: StudentAwardee }) {
  return (
    <article className="group relative isolate flex h-full flex-col items-center overflow-hidden rounded-2xl border border-line bg-white px-5 pb-6 text-center transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 motion-reduce:hover:translate-y-0">
      {/* A soft tint behind the medal, so the card has a top without a hard band. */}
      <span aria-hidden className="absolute inset-x-0 top-0 -z-10 h-28 bg-linear-to-b from-primary/6 to-transparent" />
      <span className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-heading ring-1 ring-line">
        {awardee.year}
      </span>

      <Medal awardee={awardee} />

      <p className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
        <FiAward aria-hidden className="shrink-0 text-sm" />
        {awardee.award}
      </p>
      <h3 className="mt-3 text-lg">{awardee.name}</h3>
      <p className="mt-1 text-sm font-medium text-primary">{awardee.department}</p>
      {awardee.programme && <p className="text-xs text-body">{awardee.programme}</p>}
      <p className="mt-3 text-sm">{awardee.description}</p>
    </article>
  )
}

/**
 * The photo as a medal: it hangs from a two-colour ribbon that starts at the card's top edge, inside a gold ring,
 * with a small medal badge at the bottom. A light sweeps across the photo on hover.
 */
function Medal({ awardee }: { awardee: StudentAwardee }) {
  return (
    <div className="flex flex-col items-center">
      <Ribbon />
      <div className="relative -mt-2 rounded-full bg-linear-to-br from-amber-200 via-amber-400 to-amber-200 p-1 shadow-lg shadow-amber-500/20">
        <div className="relative size-28 overflow-hidden rounded-full ring-4 ring-white">
          <Portrait
            name={awardee.name}
            photoUrl={awardee.photoUrl}
            className="transition-transform duration-500 group-hover:scale-105 motion-reduce:group-hover:scale-100"
          />
          <span
            aria-hidden
            className="absolute inset-y-0 -left-full w-2/3 -skew-x-12 bg-linear-to-r from-transparent via-white/40 to-transparent transition-[left] duration-700 ease-out group-hover:left-[130%] motion-reduce:hidden"
          />
        </div>
        <span
          aria-hidden
          className="absolute -bottom-3 left-1/2 flex size-8 -translate-x-1/2 items-center justify-center rounded-full bg-linear-to-br from-amber-300 to-amber-500 text-base text-white ring-4 ring-white"
        >
          <LuMedal />
        </span>
      </div>
    </div>
  )
}

/** A medal ribbon: two strips in the college colours meeting in a V, each with a light centre stripe. */
function Ribbon() {
  return (
    <svg viewBox="0 0 64 40" aria-hidden className="h-10 w-16">
      <path d="M6 0h18l14 40H22z" className="fill-primary" />
      <path d="M13 0h4l14 40h-4z" className="fill-white/35" />
      <path d="M58 0H40L26 40h16z" className="fill-secondary" />
      <path d="M51 0h-4L33 40h4z" className="fill-white/35" />
    </svg>
  )
}
