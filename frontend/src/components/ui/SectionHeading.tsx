import { cn } from '@/lib'
import type { SectionIntro } from '@/types/common'
import { ArrowLink } from './ArrowLink'
import { BlurFade } from './BlurFade'
import { Highlighter } from './Highlighter'
import { TextReveal } from './TextReveal'

interface SectionHeadingProps {
  intro: SectionIntro
  align?: 'left' | 'center'
  /**
   * Left-aligned headings only: a thin grey line under the title and link, with a thick gradient bar under the title (as
   * under the chosen Vision / Mission tab) that fades out towards its end. Meant for headings without a description.
   */
  ruled?: boolean
  className?: string
}

/**
 * A section's title, description and optional link. When scrolled into view the title's words rise into
 * place, then the description and link fade in. A word or phrase of the title named in `highlight` is then marked
 * with a hand-drawn highlight (see Highlighter).
 */
export function SectionHeading({ intro, align = 'left', ruled = false, className }: SectionHeadingProps) {
  const { title, description, action, highlight } = intro

  if (align === 'center') {
    return (
      <div className={cn('mx-auto mb-12 max-w-2xl text-center', className)}>
        <h2 className="text-3xl sm:text-4xl">
          <Title text={title} highlight={highlight} />
        </h2>
        {description && (
          <BlurFade delay={0.15}>
            <p className="mt-4">{description}</p>
          </BlurFade>
        )}
      </div>
    )
  }

  return (
    <div
      className={cn(
        'mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
        ruled && 'relative flex-row items-end justify-between pb-4',
        className,
      )}
    >
      {ruled && (
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gray-300" />
      )}
      <div className="max-w-2xl">
        <h2 className={cn('text-3xl sm:text-4xl', ruled && 'relative w-fit')}>
          <Title text={title} highlight={highlight} />
          {/* Sits on the thin line, and runs a little past the title as it fades away. */}
          {ruled && (
            <span
              aria-hidden
              className="absolute -bottom-4 left-0 h-1 w-[calc(100%+4rem)] rounded-full bg-linear-to-r from-primary via-secondary via-65% to-secondary/0"
            />
          )}
        </h2>
        {description && (
          <BlurFade delay={0.15}>
            <p className="mt-4">{description}</p>
          </BlurFade>
        )}
      </div>
      {action && (
        <BlurFade delay={0.2}>
          <ArrowLink href={action.href}>{action.label}</ArrowLink>
        </BlurFade>
      )}
    </div>
  )
}

/**
 * The title's words rising into place; the `highlight` part (if it is in the title) is marked once its words have
 * risen. Each part keeps the rising words of TextReveal.
 */
function Title({ text, highlight }: { text: string; highlight?: string }) {
  const at = highlight ? text.indexOf(highlight) : -1
  if (!highlight || at < 0) return <TextReveal text={text} />

  const before = text.slice(0, at).trim()
  const after = text.slice(at + highlight.length).trim()
  const wordsBefore = before ? before.split(/\s+/).length : 0
  // TextReveal starts each word 0.06 s after the one before; the marked part carries on from there.
  const markDelay = wordsBefore * 0.06

  return (
    <>
      {before && <TextReveal text={before} />}
      {before && ' '}
      <Highlighter delay={Math.round((markDelay + 0.7) * 1000)}>
        <TextReveal text={highlight} delay={markDelay} />
      </Highlighter>
      {after && ' '}
      {after && <TextReveal text={after} delay={markDelay + highlight.split(/\s+/).length * 0.06} />}
    </>
  )
}
