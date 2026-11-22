import { useId, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowLink, TextReveal } from '@/components/ui'
import { cn, easeSmooth, pillSpring } from '@/lib'
import type { VisionContent } from '@/types/home'

/** Vision, mission, ... as underlined tabs: the chosen tab's statement, then its photo. */
export function VisionPanel({ content }: { content: VisionContent }) {
  const { intro, tabs } = content
  const baseId = useId()
  const [activeId, setActiveId] = useState(tabs[0]?.id)
  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0]

  if (!active) return null

  return (
    <div className="flex h-full flex-col">
      <h2 className="text-3xl sm:text-4xl">
        <TextReveal text={intro.title} />
      </h2>
      {intro.description && <p className="mt-4">{intro.description}</p>}

      <div role="tablist" aria-label={intro.title} className="mt-6 flex gap-8 border-b border-line">
        {tabs.map((tab) => {
          const selected = tab.id === active.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${baseId}-${tab.id}-tab`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              onClick={() => setActiveId(tab.id)}
              className={cn(
                'relative -mb-px pb-3 text-lg font-semibold transition-colors',
                selected ? 'text-primary' : 'text-body hover:text-heading',
              )}
            >
              {tab.title}
              {/* The underline slides to the chosen tab (one shared element, see layoutId). */}
              {selected && (
                <motion.span
                  layoutId={`${baseId}-underline`}
                  transition={pillSpring}
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary"
                />
              )}
            </button>
          )
        })}
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-${active.id}-tab`}
        className="mt-6 flex flex-1 flex-col"
      >
        <motion.p
          key={active.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: easeSmooth }}
          className="text-lg leading-relaxed text-heading"
        >
          {active.summary}
        </motion.p>

        {intro.action && (
          <ArrowLink href={intro.action.href} className="mt-4 self-start">
            {intro.action.label}
          </ArrowLink>
        )}

        {/* Every tab's photo is in place (so all are loaded); the chosen one fades in on top and the old one is
            hidden once it is covered. On large screens the photo fills the height left beside the noticeboard.
            The photos settle from a slight zoom as they scroll into view (scroll-zoom in index.css). */}
        {/* overflow-clip, not overflow-hidden, so scroll-zoom follows the page (see AboutSection). */}
        <div className="relative mt-6 aspect-16/10 overflow-clip rounded-2xl bg-surface lg:aspect-auto lg:min-h-64 lg:flex-1">
          <div className="absolute inset-0 scroll-zoom [--zoom-from:1.1]">
            {tabs.map((tab) => {
              const shown = tab.id === active.id
              return (
                <motion.img
                  key={tab.id}
                  src={tab.imageUrl}
                  alt=""
                  loading="lazy"
                  initial={false}
                  animate={shown ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.05 }}
                  transition={shown ? { duration: 0.6, ease: easeSmooth } : { duration: 0, delay: 0.6 }}
                  className={cn('absolute inset-0 h-full w-full object-cover', shown && 'z-10')}
                />
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
