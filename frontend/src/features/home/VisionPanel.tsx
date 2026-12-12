import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { FiArrowUpRight } from 'react-icons/fi'
import { AppLink } from '@/components/ui'
import { useSplashGone } from '@/hooks'
import { cn, easeSmooth, pillSpring } from '@/lib'
import type { LinkItem } from '@/types/common'
import type { VisionContent } from '@/types/home'

/**
 * Vision, mission, ... as large underlined tabs that double as the panel's title (the section heading is there for
 * screen readers only, so "Vision & Mission" is not shown twice): the chosen tab's statement, then its photo.
 */
export function VisionPanel({ content }: { content: VisionContent }) {
  const { intro, tabs } = content
  const baseId = useId()
  const [activeId, setActiveId] = useState(tabs[0]?.id)
  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0]
  // The photos wait for the loading screen to go (nothing under it can be seen), so on a first visit they do not share
  // the connection with the site's code and the hero photo.
  const splashGone = useSplashGone()

  if (!active) return null

  return (
    <div className="flex h-full flex-col">
      <h2 className="sr-only">{intro.title}</h2>

      <div role="tablist" aria-label={intro.title} className="flex gap-10 border-b border-line">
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
                'relative -mb-px pb-4 text-2xl font-bold tracking-tight transition-colors sm:text-3xl',
                selected ? 'text-heading' : 'text-body/40 hover:text-body',
              )}
            >
              {tab.title}
              {/* The underline slides to the chosen tab (one shared element, see layoutId). */}
              {selected && (
                <motion.span
                  layoutId={`${baseId}-underline`}
                  transition={pillSpring}
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-1 rounded-full bg-linear-to-r from-primary to-secondary"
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
        {intro.description && <p className="mb-4">{intro.description}</p>}
        {/* The statement, set off by an accent bar on its left. */}
        <motion.p
          key={active.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: easeSmooth }}
          className="border-l-4 border-primary pl-5 text-lg leading-relaxed font-medium text-heading"
        >
          {active.summary}
        </motion.p>

        {/* Every tab's photo is in place (so all are loaded); the chosen one fades in on top and the old one is
            hidden once it is covered. On large screens the photo fills the height left beside the noticeboard.
            The photos settle from a slight zoom as they scroll into view (scroll-zoom in index.css). */}
        {/* The photo is the "Read more" link (see PhotoFrame). overflow-clip, not overflow-hidden, so scroll-zoom
            follows the page (see AboutSection). */}
        <PhotoFrame
          action={intro.action}
          caption={active.title}
          className="relative mt-6 block aspect-16/10 overflow-clip rounded-2xl bg-surface lg:aspect-auto lg:min-h-64 lg:flex-1"
        >
          <div className="absolute inset-0 scroll-zoom [--zoom-from:1.1]">
            {tabs.map((tab) => {
              const shown = tab.id === active.id
              return (
                <motion.img
                  key={tab.id}
                  src={splashGone ? tab.imageUrl : undefined}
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
        </PhotoFrame>
      </div>
    </div>
  )
}

interface PhotoFrameProps {
  action?: LinkItem
  /** The chosen tab's name, e.g. "Vision", for screen readers ("Read more: Vision"). */
  caption: string
  className: string
  children: ReactNode
}

/**
 * Makes the photo the panel's "Read more" link. A round arrow button waits in the corner (so it is clear on touch
 * screens too); on hover the photo slowly zooms, a shade rises from the bottom, and the button opens out to show
 * its label. Without a link the photo is shown as it is.
 */
function PhotoFrame({ action, caption, className, children }: PhotoFrameProps) {
  if (!action) return <div className={className}>{children}</div>

  return (
    <AppLink href={action.href} aria-label={`${action.label}: ${caption}`} className={cn('group isolate', className)}>
      {/* Slow zoom on hover, on its own layer so it adds to the scroll zoom inside instead of replacing it. */}
      <div className="absolute inset-0 transition-transform duration-700 ease-smooth group-hover:scale-105">
        {children}
      </div>

      <div
        aria-hidden
        className="absolute inset-0 z-20 bg-linear-to-t from-heading/60 via-heading/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
      />

      {/* Round arrow button; on hover it widens to show the label and the arrow turns to point right. */}
      <span
        aria-hidden
        className="absolute right-5 bottom-5 z-20 flex h-12 items-center rounded-full bg-white pl-[0.9rem] pr-[0.9rem] text-heading shadow-lg transition-all duration-500 ease-smooth group-hover:bg-primary group-hover:pl-5 group-hover:text-white group-focus-visible:bg-primary group-focus-visible:pl-5 group-focus-visible:text-white"
      >
        <span className="grid grid-cols-[0fr] transition-[grid-template-columns] duration-500 ease-smooth group-hover:grid-cols-[1fr] group-focus-visible:grid-cols-[1fr]">
          <span className="overflow-hidden whitespace-nowrap text-sm font-semibold">
            <span className="pr-2">{action.label}</span>
          </span>
        </span>
        <FiArrowUpRight className="shrink-0 text-xl transition-transform duration-500 ease-smooth group-hover:rotate-45 group-focus-visible:rotate-45" />
      </span>
    </AppLink>
  )
}
