import { useId, useState } from 'react'
import { motion } from 'motion/react'
import { FiClipboard } from 'react-icons/fi'
import { AutoScrollArea, BlurFade, ButtonLink, NoticeItem, Section } from '@/components/ui'
import { cn, pillSpring } from '@/lib'
import type { LinkItem } from '@/types/common'
import type { Notice, NoticeCategory, NoticesContent, VisionContent } from '@/types/home'
import { VisionPanel } from './VisionPanel'

interface NoticesSectionProps {
  content: NoticesContent
  vision: VisionContent
}

/** Vision & mission beside the noticeboard (announcements plus the notice categories). */
export function NoticesSection({ content, vision }: NoticesSectionProps) {
  return (
    <Section id="notices" tone="muted">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-8">
        <BlurFade className="h-full">
          <VisionPanel content={vision} />
        </BlurFade>

        <BlurFade delay={0.1} className="h-full">
          <Noticeboard content={content} />
        </BlurFade>
      </div>
    </Section>
  )
}

/** A card with a coloured header, category tabs, a list that scrolls by itself, and "view all" buttons. */
function Noticeboard({ content }: { content: NoticesContent }) {
  const { newLabel, emptyLabel, announcements, noticeboard } = content
  const { title } = noticeboard

  // Announcements are the first tab, ahead of the notice categories. Both "view all" links become buttons.
  const categories: NoticeCategory[] = [
    { id: 'announcements', label: announcements.title, items: announcements.items },
    ...noticeboard.categories,
  ]
  const actions = [announcements.action, noticeboard.action].filter((action): action is LinkItem => Boolean(action))

  const baseId = useId()
  const [activeId, setActiveId] = useState(categories[0].id)
  const active = categories.find((category) => category.id === activeId) ?? categories[0]

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      {/* The same blue-to-purple gradient as the Login button. */}
      <div className="bg-linear-to-r from-primary to-secondary px-6 py-5 text-white">
        <h2 className="flex items-center gap-3 text-xl text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
            <FiClipboard aria-hidden />
          </span>
          {title}
        </h2>

        {/* isolate: the white pill (layer 1) and the labels (layer 2) stack only within this row. */}
        <div role="tablist" aria-label={title} className="isolate mt-4 flex flex-wrap gap-2">
          {categories.map((category) => {
            const selected = category.id === active.id
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                id={`${baseId}-${category.id}-tab`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                onClick={() => setActiveId(category.id)}
                className={cn(
                  'relative flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-300',
                  selected ? 'text-primary' : 'bg-white/15 text-white hover:bg-white/25',
                )}
              >
                {/* The white pill slides to the chosen tab (one shared element, see layoutId), under every label. */}
                {selected && (
                  <motion.span
                    layoutId={`${baseId}-pill`}
                    transition={pillSpring}
                    aria-hidden
                    className="absolute inset-0 z-1 rounded-full bg-white"
                  />
                )}
                <span className="relative z-2">{category.label}</span>
                <span
                  className={cn(
                    'relative z-2 rounded-full px-1.5 py-0.5 text-[0.65rem] font-semibold leading-none',
                    selected ? 'bg-primary/10' : 'bg-white/20',
                  )}
                >
                  {category.items.length}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-${active.id}-tab`}>
        {/* The key restarts the list at the top, and fades it in, whenever the tab changes. */}
        <motion.div key={active.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <NoticeList label={`${title}: ${active.label}`} items={active.items} newLabel={newLabel} emptyLabel={emptyLabel} />
        </motion.div>
      </div>

      {actions.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-3 border-t border-line px-6 py-4">
          {actions.map((action) => (
            <ButtonLink key={action.href} href={action.href} variant="outline" size="sm" className="flex-1 basis-40">
              {action.label}
            </ButtonLink>
          ))}
        </div>
      )}
    </div>
  )
}

interface NoticeListProps {
  label: string
  items: Notice[]
  newLabel: string
  emptyLabel: string
}

function NoticeList({ label, items, newLabel, emptyLabel }: NoticeListProps) {
  if (items.length === 0) {
    return <p className="flex h-96 items-center justify-center px-6 text-sm">{emptyLabel}</p>
  }

  return (
    <AutoScrollArea label={label} className="h-96">
      <ul>
        {items.map((notice) => (
          <li key={notice.id}>
            <NoticeItem notice={notice} newLabel={newLabel} />
          </li>
        ))}
      </ul>
    </AutoScrollArea>
  )
}
