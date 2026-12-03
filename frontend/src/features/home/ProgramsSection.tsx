import { useRef } from 'react'
import type { ReactNode } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { ProgramCard } from '@/components/cards'
import { Section, SectionHeading } from '@/components/ui'
import { usePrefersReducedMotion } from '@/hooks'
import type { ListSection } from '@/types/common'
import type { Program } from '@/types/home'

/** How much smaller a card gets once the next one covers it. */
const SHRINK = 0.06
/** How dark a covered card gets (0 to 1). */
const SHADE = 0.35

/**
 * Highlights (Principal's Desk, Media Coverage, Achievements, ...) as stacking cards. Each card sticks just below the menu bar (a little lower than the one
 * before, so the edges show) and the next one slides over it. The covered cards shrink and darken a little.
 */
export function ProgramsSection({ content }: { content: ListSection<Program> }) {
  const { intro, items, ctaLabel } = content
  const listRef = useRef<HTMLUListElement>(null)
  // 0 when the top of the list reaches the top of the window, 1 when its bottom does.
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start start', 'end start'] })
  const reducedMotion = usePrefersReducedMotion()

  return (
    <Section id="highlights">
      <SectionHeading intro={intro} align="center" />

      <ul ref={listRef} className="flex flex-col gap-12">
        {items.map((program, index) => (
          // Never inside an element with overflow hidden or auto: that stops position: sticky from working.
          <li key={program.id} className="sticky" style={{ top: `calc(5rem + ${index * 1.5}rem)` }}>
            <StackedCard progress={scrollYProgress} index={index} total={items.length} still={reducedMotion}>
              <ProgramCard program={program} ctaLabel={ctaLabel} />
            </StackedCard>
          </li>
        ))}
      </ul>
    </Section>
  )
}

interface StackedCardProps {
  progress: MotionValue<number>
  index: number
  total: number
  /** Visitors who prefer reduced motion: the cards still stack, but do not shrink or darken. */
  still: boolean
  children: ReactNode
}

function StackedCard({ progress, index, total, still, children }: StackedCardProps) {
  // A card shrinks during its share of the list's scroll, while the next card slides over it.
  // The last card is never covered, so it stays as it is.
  const covered = index < total - 1
  const range = [index / total, (index + 1) / total]
  const scale = useTransform(progress, range, [1, covered ? 1 - SHRINK : 1])
  const shade = useTransform(progress, range, [0, covered ? SHADE : 0])

  // will-change puts the card, and the shade over it, on their own GPU layers. Scrolling then only scales and
  // fades those layers, instead of repainting the whole card (photo, text and shadow) on every frame.
  return (
    <motion.div style={still ? undefined : { scale }} className="relative origin-top will-change-transform">
      {children}
      <motion.div
        aria-hidden
        style={{ opacity: still ? 0 : shade }}
        className="pointer-events-none absolute inset-0 rounded-3xl bg-heading will-change-[opacity]"
      />
    </motion.div>
  )
}
