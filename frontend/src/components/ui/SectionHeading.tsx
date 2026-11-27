import { cn } from '@/lib'
import type { SectionIntro } from '@/types/common'
import { ArrowLink } from './ArrowLink'
import { BlurFade } from './BlurFade'
import { Highlighter } from './Highlighter'
import { TextReveal } from './TextReveal'

interface SectionHeadingProps {
  intro: SectionIntro
  align?: 'left' | 'center'
  className?: string
}

/**
 * A section's title, description and optional link. When scrolled into view the title's words rise into
 * place, then the description and link fade in. A word or phrase of the title named in `highlight` is then marked
 * with a hand-drawn highlight (see Highlighter).
 */
export function SectionHeading({ intro, align = 'left', className }: SectionHeadingProps) {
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
    <div className={cn('mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="max-w-2xl">
        <h2 className="text-3xl sm:text-4xl">
          <Title text={title} highlight={highlight} />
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
