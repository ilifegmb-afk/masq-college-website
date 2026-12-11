import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FiCheck, FiChevronDown } from 'react-icons/fi'
import { cn, easeSmooth } from '@/lib'

interface FilterDropdownProps {
  label: string
  /** Text of the "no filter" choice, e.g. "All subjects". */
  allLabel: string
  options: string[]
  value: string
  onChange: (value: string) => void
}

/** A single-choice drop-down in the site's style (not the browser's own list). Click outside or Escape closes it. */
export function FilterDropdown({ label, allLabel, options, value, onChange }: FilterDropdownProps) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const listId = useId()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const choose = (next: string) => {
    onChange(next)
    setOpen(false)
    button.current?.focus()
  }
  const choices = [{ value: '', label: allLabel }, ...options.map((option) => ({ value: option, label: option }))]

  return (
    <div ref={root} className="relative min-w-0">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label}: ${value || allLabel}`}
        className={cn(
          'flex h-10 w-full items-center gap-2 rounded-md border bg-white px-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          value ? 'border-primary font-medium text-primary' : 'border-line text-heading hover:border-primary',
          open && 'border-primary',
        )}
      >
        <span className="min-w-0 flex-1 truncate">{value || allLabel}</span>
        <FiChevronDown aria-hidden className={cn('shrink-0 text-body transition-transform duration-300', open && 'rotate-180')} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listId}
            aria-label={label}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
            transition={{ duration: 0.25, ease: easeSmooth }}
            className="scrollbar-slim absolute inset-x-0 top-full z-30 mt-2 max-h-64 overflow-y-auto overscroll-contain rounded-md bg-white py-1 shadow-xl shadow-heading/10 ring-1 ring-line"
          >
            {choices.map((choice) => {
              const selected = choice.value === value
              return (
                <li key={choice.value || 'all'}>
                  <button
                    type="button"
                    onClick={() => choose(choice.value)}
                    aria-pressed={selected}
                    className={cn(
                      'flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-surface',
                      selected ? 'font-semibold text-primary' : 'text-heading',
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate">{choice.label}</span>
                    {selected && <FiCheck aria-hidden className="shrink-0" />}
                  </button>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
