import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { cn } from '@/lib'

interface PaginationProps {
  /** The page shown, counted from 1. */
  page: number
  pageCount: number
  onChange: (page: number) => void
  /** What the pages are of, for screen readers, e.g. "Announcements pages". */
  label: string
  className?: string
}

const stepClass =
  'flex h-9 items-center gap-1 rounded-full border border-line px-3 text-sm font-medium text-heading transition-colors enabled:cursor-pointer enabled:hover:border-primary enabled:hover:text-primary disabled:opacity-40'

/**
 * Previous / next and the page numbers. With many pages it shows the first, the last and the two either side of the
 * current one, with "..." for the rest. Nothing when everything fits on one page.
 */
export function Pagination({ page, pageCount, onChange, label, className }: PaginationProps) {
  if (pageCount <= 1) return null

  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (number) => number === 1 || number === pageCount || Math.abs(number - page) <= 1,
  )

  return (
    <nav aria-label={label} className={cn('flex flex-wrap items-center justify-center gap-2', className)}>
      <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1} className={stepClass}>
        <FiChevronLeft aria-hidden />
        Previous
      </button>

      <ul className="flex items-center gap-1.5">
        {pages.map((number, i) => (
          <li key={number} className="flex items-center gap-1.5">
            {/* A gap in the numbers. */}
            {i > 0 && number - pages[i - 1] > 1 && (
              <span aria-hidden className="px-1 text-body">
                ...
              </span>
            )}
            <button
              type="button"
              onClick={() => onChange(number)}
              aria-current={number === page ? 'page' : undefined}
              aria-label={`Page ${number}`}
              className={cn(
                'grid size-9 cursor-pointer place-items-center rounded-full text-sm font-semibold transition-colors',
                number === page
                  ? 'bg-linear-to-r from-primary to-secondary text-white shadow-md'
                  : 'border border-line text-heading hover:border-primary hover:text-primary',
              )}
            >
              {number}
            </button>
          </li>
        ))}
      </ul>

      <button type="button" onClick={() => onChange(page + 1)} disabled={page === pageCount} className={stepClass}>
        Next
        <FiChevronRight aria-hidden />
      </button>
    </nav>
  )
}
