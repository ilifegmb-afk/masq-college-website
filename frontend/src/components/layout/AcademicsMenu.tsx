import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import type { Transition } from 'motion/react'
import { FiArrowRight, FiArrowUpRight, FiChevronDown, FiSearch, FiX } from 'react-icons/fi'
import { AppLink } from '@/components/ui'
import { usePrefersReducedMotion } from '@/hooks'
import { cn, pillSpring } from '@/lib'
import type { AcademicsPanelContent, PanelDepartment, PanelProgramme } from '@/types/navigation'

/*
 * The Academics menu panel, after the FLST studio menu (mixdesign.dev/themeforest/flst): there the small nav bar
 * itself grows into a full menu. Here the panel grows out of the Academics button: its white background, a thin
 * strip under the button at first, stretches to the panel's width and then drops open, while the contents rise into
 * place one after another and the page behind dims. Easing is FLST's, cubic-bezier(0.625, 0.05, 0, 1).
 *
 * Performance: only `transform` and `opacity` are animated (the background is scaled, not clipped or resized), and
 * as whole `transform` strings rather than Motion's separate x / y / scale values, so Motion hands them to the
 * browser's own animation engine: they run on the graphics card without the main thread redrawing the long home
 * page on every frame. The photos and icons are loaded and decoded as soon as the pointer or keyboard reaches the
 * button, before the panel opens.
 */
const easeMenu = [0.625, 0.05, 0, 1] as const
/** Widest the panel gets, and the least space it leaves on each side of the page. */
const MAX_WIDTH = 1400
const EDGE = 32
/** Space between the menu bar and the panel. */
const PANEL_GAP = 0
/** How long the mouse rests on the button before the panel opens, so just passing over it does nothing. */
const OPEN_DELAY = 120
/** How long the mouse may be off both the button and the panel before it closes: time to cross the gap. */
const CLOSE_DELAY = 250

interface Geometry {
  top: number
  left: number
  width: number
  maxHeight: number
  /** The button's left and right edges, measured from the panel's left and right edges. */
  fromLeft: number
  fromRight: number
}

function measure(button: HTMLElement): Geometry {
  const bar = button.closest('[data-menu-bar]') ?? button
  const top = bar.getBoundingClientRect().bottom + PANEL_GAP
  // Centred in the page's visible width: window.innerWidth would include the scrollbar and leave the right-hand
  // gap narrower than the left one.
  const pageWidth = document.documentElement.clientWidth
  const width = Math.min(pageWidth - EDGE * 2, MAX_WIDTH)
  const left = (pageWidth - width) / 2
  const rect = button.getBoundingClientRect()
  return {
    top,
    left,
    width,
    maxHeight: window.innerHeight - top - 16,
    fromLeft: Math.max(0, rect.left - left),
    fromRight: Math.max(0, left + width - rect.right),
  }
}

interface AcademicsMenuProps {
  label: string
  content: AcademicsPanelContent
  /** Classes of a top-level menu entry, so the button matches its neighbours. */
  className: string
}

/**
 * The "Academics" entry of the menu bar: hovering it opens the Academics panel, and moving the mouse away closes it.
 * Keyboard and touch open it with a press. Only a press moves focus into the panel.
 */
export function AcademicsMenu({ label, content, className }: AcademicsMenuProps) {
  const [geometry, setGeometry] = useState<Geometry | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const [byHover, setByHover] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const open = geometry !== null

  // Load and decode the panel's images ahead of time (once), so opening it does not stall on them.
  const preloaded = useRef(false)
  const preload = () => {
    if (preloaded.current) return
    preloaded.current = true
    const urls = [
      ...content.departmentGroups.flatMap((group) => group.items.map((item) => item.iconUrl)),
      ...content.programmeGroups.flatMap((group) => group.items.map((item) => item.imageUrl)),
    ]
    for (const url of urls) {
      if (!url) continue
      const image = new Image()
      image.src = url
      image.decode().catch(() => {})
    }
  }

  const cancelTimer = useCallback(() => window.clearTimeout(timer.current), [])
  useEffect(() => cancelTimer, [cancelTimer])

  const close = useCallback(() => {
    cancelTimer()
    setGeometry(null)
  }, [cancelTimer])
  const closeAndRefocus = useCallback(() => {
    close()
    buttonRef.current?.focus()
  }, [close])

  const openPanel = (hover: boolean) => {
    cancelTimer()
    if (!buttonRef.current) return
    setByHover(hover)
    setGeometry(measure(buttonRef.current))
  }

  // Mouse only: a touch also fires pointer enter / leave, and there the press does the opening and closing.
  const handlePointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    cancelTimer()
    if (!open) timer.current = window.setTimeout(() => openPanel(true), OPEN_DELAY)
  }
  const handlePointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    cancelTimer()
    // Not while someone is typing in the department search: the mouse drifting off the panel would lose the search.
    if (document.activeElement?.matches('[data-menu-search]')) return
    if (open) timer.current = window.setTimeout(close, CLOSE_DELAY)
  }

  // While open: Esc closes it, and the page behind does not scroll at all (wheel, trackpad, keys, scrollbar drag).
  // The page is locked with overflow: hidden on <html>; `scrollbar-gutter: stable` (index.css) keeps the
  // scrollbar's space, so the page's width does not change and nothing behind the panel shifts or re-lays out.
  // The panel's own scroll area still scrolls, and overscroll-contain stops it passing the scroll on.
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAndRefocus()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', close)
    return () => {
      root.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', close)
    }
  }, [open, close, closeAndRefocus])

  return (
    <li className="relative flex h-full items-center">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onPointerEnter={(event) => {
          preload()
          handlePointerEnter(event)
        }}
        onPointerLeave={handlePointerLeave}
        onFocus={preload}
        // A press on a hover-opened panel keeps it open (and moves focus into it) rather than shutting it.
        onClick={() => (open && !byHover ? close() : openPanel(false))}
        className={cn(className, open && 'text-primary')}
      >
        {open && (
          <motion.span
            layoutId="main-menu-highlight"
            transition={pillSpring}
            aria-hidden
            className="absolute inset-0 -z-10 rounded-md bg-primary/5"
          />
        )}
        <span>{label}</span>
        <FiChevronDown
          aria-hidden
          className={cn('transition-transform duration-300 ease-smooth motion-reduce:transition-none', open && 'rotate-180')}
        />
      </button>

      {createPortal(
        <AnimatePresence>
          {geometry && (
            <Panel
              key="panel"
              id={panelId}
              content={content}
              geometry={geometry}
              takeFocus={!byHover}
              onClose={closeAndRefocus}
              onPointerEnter={handlePointerEnter}
              onPointerLeave={handlePointerLeave}
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </li>
  )
}

interface PanelProps {
  id: string
  content: AcademicsPanelContent
  geometry: Geometry
  takeFocus: boolean
  onClose: () => void
  onPointerEnter: (event: PointerEvent) => void
  onPointerLeave: (event: PointerEvent) => void
}

function Panel({ id, content, geometry, takeFocus, onClose, onPointerEnter, onPointerLeave }: PanelProps) {
  const reducedMotion = usePrefersReducedMotion()
  const panelRef = useRef<HTMLDivElement>(null)
  const { top, left, width, maxHeight, fromLeft, fromRight } = geometry

  // Focus moves into the panel when it is opened by a press, so the keyboard carries on from there. It waits a frame, so the
  // panel's first frame is drawn before the browser works out where focus lands.
  useEffect(() => {
    if (!takeFocus) return
    const frame = requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
  }, [takeFocus])

  // The background starts as a thin strip as wide as the button, just under it, stretches to the full width, then
  // drops to the full height. Closing runs the same steps backwards, a little quicker.
  const buttonWidth = Math.max(1, width - fromLeft - fromRight)
  const narrow = Math.max(0.02, buttonWidth / width)
  const origin = `${((fromLeft + buttonWidth / 2) / width) * 100}% 0%`
  const thin = 0.01
  const shut = `scale(${narrow}, ${thin})`
  const strip = `scale(1, ${thin})`
  const full = 'scale(1, 1)'
  const grow: Transition = { duration: 1, ease: easeMenu, times: [0, 0.4, 1] }
  const shrink: Transition = { duration: 0.6, ease: easeMenu, times: [0, 0.5, 1], delay: 0.12 }

  // The close button and the three blocks (departments, programmes, quick links) rise into place one after another,
  // as the background finishes growing behind them.
  const block = (index: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, transform: 'translateY(28px)' },
          animate: {
            opacity: 1,
            transform: 'translateY(0px)',
            transition: { duration: 0.7, ease: easeMenu, delay: 0.5 + index * 0.075 },
          },
          exit: { opacity: 0, transform: 'translateY(10px)', transition: { duration: 0.15 } },
        }

  return (
    <>
      {/* The dimmed page, from the bottom of the menu bar down, so the header and the bar keep their colours.
          A plain tint (no backdrop blur): a blur would be redrawn on every frame of the opening animation.
          A click on it closes the panel. */}
      <motion.div
        aria-hidden
        onClick={onClose}
        style={{ top: top - PANEL_GAP }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.6 } }}
        exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.1 } }}
        className="fixed inset-x-0 bottom-0 z-30 bg-heading/50 will-change-[opacity]"
      />

      <motion.div
        ref={panelRef}
        id={id}
        role="dialog"
        aria-label={content.title}
        tabIndex={-1}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        style={{ top, left, width, maxHeight }}
        initial={reducedMotion ? { opacity: 0 } : false}
        animate={reducedMotion ? { opacity: 1 } : undefined}
        exit={reducedMotion ? { opacity: 0 } : undefined}
        className="fixed z-40 flex flex-col outline-none"
      >
        {/* The background (with its shadow), scaled rather than resized or clipped: see the note at the top.
            A light theme: a pale blue-to-lilac wash with a blue glow from the top-left corner and a purple one from
            the bottom-right, faint dots fading out from the top-right, and a dark-to-bright brand gradient strip
            along the top. All of it is still, so it costs nothing while the panel animates. */}
        <motion.div
          aria-hidden
          style={{ transformOrigin: origin }}
          initial={reducedMotion ? false : { transform: shut }}
          animate={reducedMotion ? undefined : { transform: [shut, strip, full], transition: grow }}
          exit={reducedMotion ? undefined : { transform: [full, strip, shut], transition: shrink }}
          className="absolute inset-0 overflow-hidden rounded-b-[14px] bg-white shadow-2xl shadow-heading/25 will-change-transform"
        >
          <span className="absolute inset-0 bg-linear-to-br from-[#fafbff] via-white to-[#fdfbff]" />
          <span className="absolute inset-0 bg-radial-[at_0%_0%] from-primary/6 via-primary/2 via-35% to-transparent to-60%" />
          <span className="absolute inset-0 bg-radial-[at_100%_100%] from-secondary/7 via-secondary/2 via-35% to-transparent to-60%" />
          <span className="dot-pattern absolute inset-0 [mask-image:radial-gradient(circle_at_100%_0%,black,transparent_40%)]" />
          <span className="absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-heading via-primary to-secondary" />
        </motion.div>

        {/* Outside the scroll area, so it stays in the corner; the scroll area's right padding keeps clear of it. */}
        <motion.div {...block(0)} className="absolute top-5 right-4 z-10 sm:top-6 lg:top-8">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close the Academics menu"
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-lg text-heading transition-colors hover:border-primary hover:bg-primary hover:text-white"
          >
            <FiX aria-hidden />
          </button>
        </motion.div>

        {/* Only this part scrolls when the panel is taller than the window; the quick links below stay in place. */}
        <div className="relative min-h-0 overflow-y-auto overscroll-contain p-5 pr-14 scrollbar-slim sm:p-6 sm:pr-16 lg:p-8 lg:pr-16">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10">
            <motion.section {...block(1)} aria-label={content.departmentsLabel}>
              <Departments content={content} onNavigate={onClose} />
            </motion.section>

            <motion.section {...block(2)} aria-label={content.programmesLabel} className="min-w-0">
              <ProgrammeGrid content={content} onNavigate={onClose} />
            </motion.section>
          </div>
        </div>

        <motion.div
          {...block(3)}
          className="relative flex shrink-0 flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-4 sm:px-6 lg:px-8"
        >
          <ul className="flex flex-wrap gap-2">
            {content.links.map((link) => (
              <li key={`${link.label}-${link.href}`}>
                <AppLink
                  href={link.href}
                  newTab={link.newTab}
                  onClick={onClose}
                  className="group flex items-center gap-1.5 rounded-full border border-line bg-white/80 px-4 py-2 text-sm font-medium text-heading transition-colors hover:border-primary hover:text-primary"
                >
                  {link.label}
                  <FiArrowRight aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5" />
                </AppLink>
              </li>
            ))}
          </ul>
          <p className="hidden text-xs text-body/70 sm:block">
            Press <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 font-sans text-[0.7rem]">Esc</kbd> to
            close
          </p>
        </motion.div>
      </motion.div>
    </>
  )
}

/**
 * One department as a row: its icon in a small tile, then its name. On hover the row takes a light brand tint,
 * the name turns to the brand colour and a small arrow slides in.
 */
function DepartmentLink({ department, onNavigate }: { department: PanelDepartment; onNavigate: () => void }) {
  return (
    <AppLink
      href={department.href}
      onClick={onNavigate}
      className="group -mx-2 flex items-center gap-3 rounded-lg px-2 py-2 transition-colors duration-200 hover:bg-primary/5"
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white shadow-sm ring-1 ring-line transition-shadow duration-200 group-hover:ring-primary/30">
        {department.iconUrl && <img src={department.iconUrl} alt="" className="h-5 w-5 object-contain" />}
      </span>
      <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-heading transition-colors duration-200 group-hover:text-primary">
        {department.label}
      </span>
      <FiArrowRight
        aria-hidden
        className="shrink-0 -translate-x-1 text-sm text-primary opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100"
      />
    </AppLink>
  )
}

/** A small label in a rounded tag, like FLST's "EXPLORE" tags. */
function Tag({ children }: { children: string }) {
  return (
    <span className="inline-block rounded-full bg-white px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-heading shadow-sm ring-1 ring-line">
      {children}
    </span>
  )
}

interface PillTabsProps {
  /** Unique prefix for the ids that tie each tab to its panel (`${baseId}-panel`). */
  baseId: string
  label: string
  items: { id: string; label: string }[]
  activeId: string
  onChange: (id: string) => void
}

/** A row of small tabs on a white pill; a gradient highlight (the Login button's) slides to the chosen one. */
function PillTabs({ baseId, label, items, activeId, onChange }: PillTabsProps) {
  return (
    <div role="tablist" aria-label={label} className="isolate flex rounded-full bg-white/80 p-1 ring-1 ring-line">
      {items.map((item) => {
        const selected = item.id === activeId
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`${baseId}-${item.id}-tab`}
            aria-selected={selected}
            aria-controls={`${baseId}-panel`}
            onClick={() => onChange(item.id)}
            className={cn(
              'relative rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors',
              selected ? 'text-white' : 'text-body hover:text-heading',
            )}
          >
            {selected && (
              <motion.span
                layoutId={`${baseId}-pill`}
                transition={pillSpring}
                aria-hidden
                className="absolute inset-0 z-1 rounded-full bg-linear-to-r from-primary to-secondary"
              />
            )}
            <span className="relative z-2">{item.label}</span>
          </button>
        )
      })}
    </div>
  )
}

/**
 * Departments by stream (Arts, Science, Languages) in three titled columns, with a search box beside the label that
 * narrows every column to the departments whose name contains what is typed. Each column title is a plain label with
 * the number of departments shown; a row fades in when it appears, and rows already shown stay still while typing.
 */
function Departments({ content, onNavigate }: { content: AcademicsPanelContent; onNavigate: () => void }) {
  const resultsId = useId()
  const [query, setQuery] = useState('')
  const term = query.trim().toLowerCase()
  const groups = content.departmentGroups.map((group) => ({
    ...group,
    items: term ? group.items.filter((department) => department.label.toLowerCase().includes(term)) : group.items,
  }))
  const matches = groups.reduce((total, group) => total + group.items.length, 0)

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tag>{content.departmentsLabel}</Tag>
        <div className="relative w-full sm:w-64">
          <FiSearch aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-body" />
          <input
            type="text"
            data-menu-search
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            // Esc clears the search first; only an empty box lets it reach the panel and close it.
            onKeyDown={(event) => {
              if (event.key === 'Escape' && query) {
                event.stopPropagation()
                setQuery('')
              }
            }}
            placeholder="Search departments"
            aria-label="Search departments"
            aria-controls={resultsId}
            autoComplete="off"
            spellCheck={false}
            className="h-9 w-full rounded-full bg-white/80 pr-9 pl-9 text-sm text-heading ring-1 ring-line outline-none transition-shadow placeholder:text-body/70 focus:ring-2 focus:ring-primary/50"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear the search"
              className="absolute top-1/2 right-2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-sm text-body transition-colors hover:bg-primary/10 hover:text-primary"
            >
              <FiX aria-hidden />
            </button>
          )}
        </div>
      </div>

      <div id={resultsId} aria-live="polite" className="mt-6">
        {matches === 0 ? (
          <p className="py-6 text-sm text-body">
            No department matches “{query.trim()}”.
          </p>
        ) : (
          <div className="grid gap-x-6 gap-y-8 sm:grid-cols-3">
            {groups.map((group) => (
              <div key={group.id}>
                <h3 className="flex items-center justify-between border-b border-line pb-2.5">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-heading">
                    {group.label}
                  </span>
                  <span className="text-[0.7rem] font-medium text-body">{group.items.length}</span>
                </h3>
                <ul className="mt-2 space-y-0.5">
                  {group.items.map((department, index) => (
                    <motion.li
                      key={department.id}
                      initial={{ opacity: 0, transform: 'translateY(6px)' }}
                      animate={{ opacity: 1, transform: 'translateY(0px)', transition: { duration: 0.3, delay: index * 0.04 } }}
                    >
                      <DepartmentLink department={department} onNavigate={onNavigate} />
                    </motion.li>
                  ))}
                  {group.items.length === 0 && <li className="px-0.5 py-2.5 text-xs text-body/70">No departments</li>}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

/** Programmes by degree: tabs (UG, PG, Ph.D.) over a grid of photo cards, ending with a "view all" tile. */
function ProgrammeGrid({ content, onNavigate }: { content: AcademicsPanelContent; onNavigate: () => void }) {
  const baseId = useId()
  const groups = content.programmeGroups.filter((group) => group.items.length > 0)
  const [activeId, setActiveId] = useState(groups[0]?.id)
  const active = groups.find((group) => group.id === activeId) ?? groups[0]

  if (!active) return null

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tag>{content.programmesLabel}</Tag>
        <PillTabs baseId={baseId} label={content.programmesLabel} items={groups} activeId={active.id} onChange={setActiveId} />
      </div>

      <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-${active.id}-tab`}>
        <ul key={active.id} className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {active.items.map((programme, index) => (
            <motion.li
              key={programme.id}
              initial={{ opacity: 0, transform: 'translateY(10px)' }}
              animate={{ opacity: 1, transform: 'translateY(0px)', transition: { duration: 0.4, delay: index * 0.04 } }}
            >
              <ProgrammeCard programme={programme} onNavigate={onNavigate} />
            </motion.li>
          ))}
          <motion.li
            initial={{ opacity: 0, transform: 'translateY(10px)' }}
            animate={{
              opacity: 1,
              transform: 'translateY(0px)',
              transition: { duration: 0.4, delay: active.items.length * 0.04 },
            }}
          >
            <AppLink
              href={content.allProgrammes.href}
              onClick={onNavigate}
              className="group flex aspect-4/3 flex-col justify-between rounded-lg bg-linear-to-br from-primary to-secondary p-3 text-white"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white/20 text-sm transition-transform duration-300 ease-smooth group-hover:rotate-45">
                <FiArrowUpRight aria-hidden />
              </span>
              <span className="text-xs font-semibold leading-snug">{content.allProgrammes.label}</span>
            </AppLink>
          </motion.li>
        </ul>
      </div>
    </>
  )
}

function ProgrammeCard({ programme, onNavigate }: { programme: PanelProgramme; onNavigate: () => void }) {
  return (
    <AppLink
      href={programme.href}
      onClick={onNavigate}
      className="group relative block aspect-4/3 overflow-hidden rounded-lg bg-surface"
    >
      {programme.imageUrl && (
        <img
          src={programme.imageUrl}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-110"
        />
      )}
      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-heading/85 via-heading/25 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 p-2.5">
        <span className="block text-sm font-bold leading-none text-white">{programme.code}</span>
        <span className="mt-1 block truncate text-[0.68rem] leading-snug text-white/80">{programme.name}</span>
      </span>
    </AppLink>
  )
}
