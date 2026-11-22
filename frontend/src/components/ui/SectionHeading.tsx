import { cn } from '@/lib'
import type { SectionIntro } from '@/types/common'
import { ArrowLink } from './ArrowLink'
import { BlurFade } from './BlurFade'
import { TextReveal } from './TextReveal'

interface SectionHeadingProps {
  intro: SectionIntro
  align?: 'left' | 'center'
  className?: string
}

/**
 * A section's title, description and optional link. When scrolled into view the title's words rise into
 * place, then the description and link fade in.
 */
export function SectionHeading({ intro, align = 'left', className }: SectionHeadingProps) {
  const { title, description, action } = intro

  if (align === 'center') {
    return (
      <div className={cn('mx-auto mb-12 max-w-2xl text-center', className)}>
        <h2 className="text-3xl sm:text-4xl">
          <TextReveal text={title} />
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
          <TextReveal text={title} />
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
