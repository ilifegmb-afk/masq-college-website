import { useId, useState } from 'react'
import { motion } from 'motion/react'
import { FiClipboard, FiSearch } from 'react-icons/fi'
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

/** The id of the tab, shown only while searching, that lists the matches from every category. */
const ALL_ID = 'all-matches'

/** Whether a notice's title, description or file names contain the search text (ignoring case). */
function matches(notice: Notice, query: string) {
  const files = notice.attachments?.map((file) => file.name).join(' ') ?? ''
  return `${notice.title} ${notice.description ?? ''} ${files}`.toLowerCase().includes(query)
}

/**
 * A card with a coloured header (title, a small search box, category tabs), a list that scrolls by itself, and
 * "view all" buttons. While searching, an "All" tab comes first and lists the matches from every category, newest
 * first; the other tabs narrow the matches to one category, and their counts show where the matches are.
 */
function Noticeboard({ content }: { content: NoticesContent }) {
  const { newLabel, emptyLabel, searchLabel, noMatchLabel, allLabel, announcements, noticeboard } = content
  const { title } = noticeboard
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  // The tab chosen among the search results; every new search starts on "All".
  const [resultTabId, setResultTabId] = useState(ALL_ID)
  const changeSearch = (value: string) => {
    setSearch(value)
    if (!value.trim()) setResultTabId(ALL_ID)
  }

  // Announcements are the first tab, ahead of the notice categories. Both "view all" links become buttons.
  const categories: NoticeCategory[] = [
    { id: 'announcements', label: announcements.title, items: announcements.items },
    ...noticeboard.categories,
  ].map((category) => (query ? { ...category, items: category.items.filter((notice) => matches(notice, query)) } : category))
  if (query) {
    // A notice filed under two categories is listed once.
    const found = new Map(categories.flatMap((category) => category.items).map((notice) => [notice.id, notice]))
    const items = [...found.values()].sort((a, b) => b.date.localeCompare(a.date))
    categories.unshift({ id: ALL_ID, label: allLabel, items })
  }
  const actions = [announcements.action, noticeboard.action].filter((action): action is LinkItem => Boolean(action))

  const baseId = useId()
  const [activeId, setActiveId] = useState('announcements')
  const shownId = query ? resultTabId : activeId
  const active = categories.find((category) => category.id === shownId) ?? categories[0]

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      {/* The same blue-to-purple gradient as the Login button. */}
      <div className="bg-linear-to-r from-primary to-secondary px-6 py-5 text-white">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex shrink-0 items-center gap-3 text-xl text-white">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15">
              <FiClipboard aria-hidden />
            </span>
            {title}
          </h2>

          {/* Small search box: translucent on the gradient, white while typing in it. Escape clears it.
              It takes the room left beside the title, up to 12rem, so it never widens the card on phones. */}
          <div className="relative min-w-0 max-w-48 flex-1">
            <input
              type="search"
              value={search}
              onChange={(event) => changeSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') changeSearch('')
              }}
              placeholder={searchLabel}
              aria-label={searchLabel}
              className="peer h-9 w-full rounded-full border border-white/25 bg-white/15 pl-8 pr-2 text-xs text-white placeholder:text-white/75 sm:pr-3 sm:text-sm transition-colors focus:border-white focus:bg-white focus:text-heading focus:placeholder:text-body/60 focus:outline-none"
            />
            {/* After the input so it can follow the input's focus (peer-focus); it turns to the brand colour. */}
            <FiSearch
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-white/80 transition-colors peer-focus:text-primary"
            />
          </div>
        </div>

        {/* isolate: the white pill (layer 1) and the labels (layer 2) stack only within this row. */}
        <div role="tablist" aria-label={title} className={cn('isolate mt-4 flex flex-wrap', query ? 'gap-1.5' : 'gap-2')}>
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
                onClick={() => (query ? setResultTabId : setActiveId)(category.id)}
                className={cn(
                  'relative flex items-center gap-2 rounded-full py-1.5 text-sm font-medium transition-colors duration-300',
                  selected ? 'text-primary' : 'bg-white/15 text-white hover:bg-white/25',
                  // The extra "All" tab shown while searching has to fit on the same row.
                  query ? 'px-2.5' : 'px-4',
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
          <NoticeList
            label={`${title}: ${active.label}`}
            items={active.items}
            newLabel={newLabel}
            emptyLabel={query ? noMatchLabel : emptyLabel}
          />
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
