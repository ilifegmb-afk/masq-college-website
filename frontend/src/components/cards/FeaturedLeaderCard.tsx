import { FiPlus } from 'react-icons/fi'
import { Portrait } from '@/components/ui'
import type { Leader } from '@/types/about'

/**
 * A top leader (Chairman, Secretary, Principal...), set apart from the other officers: a full-width card in a soft
 * white-to-gray gradient with a square, rounded portrait, a role tag, and the leader's message when they have one.
 */
export function FeaturedLeaderCard({ leader }: { leader: Leader }) {
  return (
    <article className="relative flex flex-col gap-6 overflow-hidden rounded-3xl border border-gray-200/80 bg-linear-to-br from-white via-gray-50 to-gray-200/80 p-5 shadow-[0_1px_2px_rgb(15_23_42/0.06),0_24px_48px_-28px_rgb(15_23_42/0.35)] sm:flex-row sm:items-center sm:gap-8 sm:p-7">
      <span aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-white blur-2xl" />
      <span aria-hidden className="pointer-events-none absolute -top-14 -right-14 size-56 rounded-full border border-gray-300/70" />
      <span aria-hidden className="pointer-events-none absolute -top-6 -right-6 size-40 rounded-full border border-gray-300/60" />
      <span aria-hidden className="pointer-events-none absolute -bottom-20 -left-16 size-52 rounded-full bg-gray-300/30" />
      <span
        aria-hidden
        className="pointer-events-none absolute right-0 bottom-0 h-32 w-48 opacity-40 [background-image:radial-gradient(rgb(100_116_139/0.35)_1px,transparent_1px)] [background-size:14px_14px] [mask-image:linear-gradient(to_top_left,black,transparent)]"
      />
      <span aria-hidden className="pointer-events-none absolute top-6 right-1/3 hidden size-3 rotate-45 rounded-[3px] border-2 border-primary/40 sm:block" />
      <FiPlus aria-hidden className="pointer-events-none absolute top-5 right-24 hidden text-lg text-gray-400 sm:block" />

      <div className="relative w-40 shrink-0 self-start sm:w-44">
        {/* Square, so the card stays short; the photo keeps its top edge, so the face is not cut off. */}
        <div className="aspect-square overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-gray-200">
          <Portrait name={leader.name} photoUrl={leader.photoUrl} className="object-top" />
        </div>
      </div>

      <div className="relative min-w-0 flex-1">
        {/* The role in the Login button's gradient (brand blue to violet). */}
        <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase">
          <span aria-hidden className="h-px w-6 bg-linear-to-r from-primary to-secondary" />
          <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">{leader.role}</span>
        </p>
        <h3 className="mt-3 text-2xl text-gray-900 sm:text-3xl">{leader.name}</h3>
        {leader.qualification && <p className="mt-1 text-sm text-gray-600">{leader.qualification}</p>}

        {leader.message && (
          <div className="mt-5 space-y-3 border-t border-gray-300/70 pt-5">
            {leader.message.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}
