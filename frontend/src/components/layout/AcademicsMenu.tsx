import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import type { Transition } from 'motion/react'
import { FiArrowRight, FiArrowUpRight, FiChevronDown, FiX } from 'react-icons/fi'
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
const PANEL_GAP = 8
/** Keys that scroll the page; they are ignored outside the panel while it is open. */
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])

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

/** The "Academics" entry of the menu bar: a button that opens the Academics panel. */
export function AcademicsMenu({ label, content, className }: AcademicsMenuProps) {
  const [geometry, setGeometry] = useState<Geometry | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()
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

  const close = useCallback(() => setGeometry(null), [])
  const closeAndRefocus = useCallback(() => {
    setGeometry(null)
    buttonRef.current?.focus()
  }, [])

  // While open: Esc closes it, and the page behind does not scroll. Scrolling is stopped by cancelling the wheel,
  // touch and scrolling keys outside the panel, not by hiding the page's scrollbar: that would change the page's
  // width and make the browser lay out and repaint the whole long page just as the panel starts to open.
  useEffect(() => {
    if (!open) return
    const insidePanel = (target: EventTarget | null) =>
      target instanceof Node && Boolean(document.getElementById(panelId)?.contains(target))
    const stopScroll = (event: Event) => {
      if (!insidePanel(event.target)) event.preventDefault()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAndRefocus()
      else if (SCROLL_KEYS.has(event.key) && !insidePanel(event.target)) event.preventDefault()
    }
    window.addEventListener('wheel', stopScroll, { passive: false })
    window.addEventListener('touchmove', stopScroll, { passive: false })
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('wheel', stopScroll)
      window.removeEventListener('touchmove', stopScroll)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', close)
    }
  }, [open, panelId, close, closeAndRefocus])

  return (
    <li className="relative flex h-full items-center">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onPointerEnter={preload}
        onFocus={preload}
        onClick={() => (open ? close() : buttonRef.current && setGeometry(measure(buttonRef.current)))}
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
          {geometry && <Panel key="panel" id={panelId} content={content} geometry={geometry} onClose={closeAndRefocus} />}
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
  onClose: () => void
}

function Panel({ id, content, geometry, onClose }: PanelProps) {
  const reducedMotion = usePrefersReducedMotion()
  const headingId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const { top, left, width, maxHeight, fromLeft, fromRight } = geometry

  // Focus moves into the panel when it opens, so the keyboard carries on from there. It waits a frame, so the
  // panel's first frame is drawn before the browser works out where focus lands.
  useEffect(() => {
    const frame = requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
  }, [])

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

  // The title row and the three blocks (departments, programmes, quick links) rise into place one after another,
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
        aria-labelledby={headingId}
        tabIndex={-1}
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
          className="absolute inset-0 overflow-hidden rounded-[14px] bg-white shadow-2xl shadow-heading/25 will-change-transform"
        >
          <span className="absolute inset-0 bg-linear-to-br from-[#fafbff] via-white to-[#fdfbff]" />
          <span className="absolute inset-0 bg-radial-[at_0%_0%] from-primary/6 via-primary/2 via-35% to-transparent to-60%" />
          <span className="absolute inset-0 bg-radial-[at_100%_100%] from-secondary/7 via-secondary/2 via-35% to-transparent to-60%" />
          <span className="dot-pattern absolute inset-0 [mask-image:radial-gradient(circle_at_100%_0%,black,transparent_40%)]" />
          <span className="absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-heading via-primary to-secondary" />
        </motion.div>

        <div className="relative overflow-y-auto overscroll-contain rounded-[14px] p-5 scrollbar-slim sm:p-6 lg:p-8">
          <motion.div {...block(0)} className="mb-6 flex items-center justify-between gap-4">
            <h2 id={headingId} className="text-2xl lg:text-3xl">
              {content.title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close the Academics menu"
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-lg text-heading transition-colors hover:border-primary hover:bg-primary hover:text-white"
            >
              <FiX aria-hidden />
            </button>
          </motion.div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10">
            <motion.section {...block(1)} aria-label={content.departmentsLabel}>
              <Departments content={content} onNavigate={onClose} />
            </motion.section>

            <motion.section {...block(2)} aria-label={content.programmesLabel} className="min-w-0">
              <ProgrammeGrid content={content} onNavigate={onClose} />
            </motion.section>
          </div>

          <motion.div
            {...block(3)}
            className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5"
          >
            <ul className="flex flex-wrap gap-2">
              {content.links.map((link) => (
                <li key={link.href}>
                  <AppLink
                    href={link.href}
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
        </div>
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

/** The first department tab, chosen when the panel opens: every department, whatever its kind. */
const ALL_DEPARTMENTS = { id: 'all', label: 'All' }

/**
 * Departments by stream (Arts, Science, Languages) in three titled columns, with buttons beside the label: All (the
 * default), or one kind at a time (Aided or Self-Finance). Each column title is a plain label,
 * with the number of departments; the rows fade in again whenever the choice changes.
 */
function Departments({ content, onNavigate }: { content: AcademicsPanelContent; onNavigate: () => void }) {
  const baseId = useId()
  const filters = content.departmentFilters.length > 0 ? [ALL_DEPARTMENTS, ...content.departmentFilters] : []
  const [filterId, setFilterId] = useState(filters[0]?.id)
  const groups = content.departmentGroups.map((group) => ({
    ...group,
    items:
      filterId && filterId !== ALL_DEPARTMENTS.id
        ? group.items.filter((department) => department.filterId === filterId)
        : group.items,
  }))

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tag>{content.departmentsLabel}</Tag>
        {filterId && filters.length > 1 && (
          <PillTabs baseId={baseId} label={content.departmentsLabel} items={filters} activeId={filterId} onChange={setFilterId} />
        )}
      </div>

      <div
        role={filterId ? 'tabpanel' : undefined}
        id={`${baseId}-panel`}
        aria-labelledby={filterId ? `${baseId}-${filterId}-tab` : undefined}
        className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-3"
      >
        {groups.map((group) => (
          <div key={group.id}>
            <h3 className="flex items-center justify-between border-b border-line pb-2.5">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-heading">
                {group.label}
              </span>
              <span className="text-[0.7rem] font-medium text-body">{group.items.length}</span>
            </h3>
            <ul key={filterId} className="mt-2 space-y-0.5">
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
