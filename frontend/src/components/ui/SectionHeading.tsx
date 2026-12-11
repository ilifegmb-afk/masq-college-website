import type { ReactNode } from 'react'
import { cn } from '@/lib'
import type { SectionIntro } from '@/types/common'
import { ArrowLink } from './ArrowLink'
import { BlurFade } from './BlurFade'
import { Highlighter } from './Highlighter'
import { TextReveal, WORD_RISE_S, WORD_STAGGER_S } from './TextReveal'

interface SectionHeadingProps {
  intro: SectionIntro
  align?: 'left' | 'center'
  /**
   * Left-aligned headings only: a thin grey line under the title and link, with a thick gradient bar under the title (as
   * under the chosen Vision / Mission tab) that fades out towards its end. Meant for headings without a description.
   */
  ruled?: boolean
  /** Left-aligned headings only: extra controls (e.g. filter buttons) before the link. */
  controls?: ReactNode
  /**
   * Left-aligned headings only: something shown right beside the title (e.g. the Live and Videos links). On phones it
   * sits above the title instead, so the bar under a ruled title stays on the line.
   */
  titleAside?: ReactNode
  className?: string
}

/**
 * A section's title, description and optional link. When scrolled into view the title's words rise into
 * place, then the description and link fade in. A word or phrase of the title named in `highlight` is then marked
 * with a hand-drawn highlight (see Highlighter).
 */
export function SectionHeading({ intro, align = 'left', ruled = false, controls, titleAside, className }: SectionHeadingProps) {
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
        !!controls && 'flex-wrap gap-y-7',
        className,
      )}
    >
      {ruled && (
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gray-300" />
      )}
      <div className="max-w-2xl">
        <div className={cn(!!titleAside && 'flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-center sm:gap-6')}>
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
          {titleAside && <BlurFade delay={0.2}>{titleAside}</BlurFade>}
        </div>
        {description && (
          <BlurFade delay={0.15}>
            <p className="mt-4">{description}</p>
          </BlurFade>
        )}
      </div>
      {(controls || action) && (
        <BlurFade delay={0.2} className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {controls}
          {action && <ArrowLink href={action.href}>{action.label}</ArrowLink>}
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
  // TextReveal starts each word a moment (WORD_STAGGER_S) after the one before; the marked part carries on from there.
  const markDelay = wordsBefore * WORD_STAGGER_S

  return (
    <>
      {before && <TextReveal text={before} />}
      {before && ' '}
      <Highlighter delay={Math.round((markDelay + WORD_RISE_S) * 1000)}>
        <TextReveal text={highlight} delay={markDelay} />
      </Highlighter>
      {after && ' '}
      {after && <TextReveal text={after} delay={markDelay + highlight.split(/\s+/).length * WORD_STAGGER_S} />}
    </>
  )
}
