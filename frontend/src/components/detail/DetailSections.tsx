import { PanelHeading } from '@/components/ui'
import { chipColour, cn } from '@/lib'

/** One titled part of a detail page's text: paragraphs, bullet points, or both. */
export interface DetailSection {
  title: string
  paragraphs?: string[]
  points?: string[]
}

interface DetailSectionsProps {
  sections: DetailSection[]
  /** Short labels shown as coloured chips at the end, e.g. "Cultural". */
  tags?: string[]
}

/**
 * The text of a single item's page (an event, an alumni chapter): titled parts, each with paragraphs and/or bullet
 * points, then the tags. A part with nothing in it is left out.
 */
export function DetailSections({ sections, tags }: DetailSectionsProps) {
  const filled = sections.filter((section) => section.paragraphs?.length || section.points?.length)

  return (
    <div className="space-y-8">
      {filled.map(({ title, paragraphs, points }) => (
        <section key={title}>
          <PanelHeading title={title} />
          {!!paragraphs?.length && (
            <div className="space-y-4">
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          )}
          {!!points?.length && (
            <ul className={cn('list-disc space-y-2 pl-5 marker:text-primary', !!paragraphs?.length && 'mt-4')}>
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          )}
        </section>
      ))}

      {!!tags?.length && (
        <ul className="flex flex-wrap gap-2 text-xs font-semibold">
          {tags.map((tag) => (
            <li key={tag} className={cn('rounded-sm px-3 py-1 ring-1 ring-inset', chipColour(tag))}>
              {tag}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
