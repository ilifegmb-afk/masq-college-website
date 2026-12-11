import { Avatar } from '@/components/ui'
import type { Leader } from '@/types/about'

/** A leader's message to visitors (e.g. the Principal's): a large photo beside their name and message. */
export function LeaderMessage({ leader }: { leader: Leader }) {
  return (
    <article className="grid gap-6 overflow-hidden rounded-2xl border border-line bg-surface md:grid-cols-5">
      <div className="md:col-span-2">
        {leader.photoUrl ? (
          <img
            src={leader.photoUrl}
            alt={leader.name}
            loading="lazy"
            className="aspect-4/3 h-full w-full object-cover md:aspect-auto md:min-h-96"
          />
        ) : (
          <div className="flex aspect-4/3 items-center justify-center md:h-full">
            <Avatar name={leader.name} size="lg" />
          </div>
        )}
      </div>

      <div className="p-6 sm:p-8 md:col-span-3 md:pl-2">
        <h3 className="text-xl">Message from the {leader.role}</h3>
        <p className="mt-1 font-medium text-heading">{leader.name}</p>
        {leader.qualification && <p className="text-sm">{leader.qualification}</p>}

        <div className="mt-6 space-y-3">
          {leader.message?.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </article>
  )
}
