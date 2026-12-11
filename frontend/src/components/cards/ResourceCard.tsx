import { FaUserPen } from 'react-icons/fa6'
import type { ELearningResource } from '@/types/academics'

/** An online resource (e-content, course, e-journals...) as a small card: its subject, title and author. Opens in a new tab. */
export function ResourceCard({ resource }: { resource: ELearningResource }) {
  const { title, subject, author, url } = resource

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col rounded-xl border border-line bg-white p-4 transition hover:border-primary/60 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {subject && <span className="text-[0.65rem] font-semibold tracking-[0.12em] text-secondary uppercase">{subject}</span>}
      <span className="mt-1 text-sm leading-snug font-semibold text-[#66258a] transition-colors group-hover:text-primary">{title}</span>

      {author && (
        // mt-auto: the author sits at the bottom, level across the cards of a row.
        <span className="mt-auto flex items-center gap-2 pt-3 text-xs font-medium text-[#66258a]">
          <span className="grid size-7 shrink-0 place-items-center rounded-full border border-primary/50 text-sm text-primary">
            <FaUserPen aria-hidden />
          </span>
          <span className="sr-only">Author:</span>
          <span className="truncate">{author}</span>
        </span>
      )}
    </a>
  )
}
