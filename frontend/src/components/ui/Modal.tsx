import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { motion, stagger } from 'motion/react'
import type { Variants } from 'motion/react'
import { cn } from '@/lib'

const sizes = {
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-4xl',
}

/**
 * The popup box. Opening: it springs up into place, then the parts marked with `modalItem` (src/lib/motion.ts)
 * slide in one after another. Closing: it fades and sinks away, a little quicker.
 */
const popup: Variants = {
  open: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      bounce: 0.25,
      visualDuration: 0.4,
      opacity: { duration: 0.25, ease: 'easeOut' },
      delayChildren: stagger(0.06, { startDelay: 0.1 }),
    },
  },
  closed: {
    opacity: 0,
    y: 24,
    scale: 0.96,
    transition: { duration: 0.2, ease: 'easeIn' },
  },
}

interface ModalProps {
  open: boolean
  /** Called when the popup asks to close: Esc, a click outside it, or the caller's own close button. */
  onClose: () => void
  /** id of the heading that names the popup, for screen readers. */
  labelledBy: string
  size?: keyof typeof sizes
  children: ReactNode
}

/**
 * A centred popup over a dimmed page. It is a native <dialog>, so focus stays inside while it is
 * open and returns to where it was when it closes. Visitors who prefer reduced motion get a plain fade.
 */
export function Modal({ open, onClose, labelledBy, size = 'md', children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  // Show the native dialog as soon as `open` turns true. Closing waits for the closing animation (see onAnimationComplete).
  useEffect(() => {
    const dialog = dialogRef.current
    if (open && dialog && !dialog.open) dialog.showModal()
  }, [open])

  return (
    <motion.dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      initial="closed"
      animate={open ? 'open' : 'closed'}
      variants={popup}
      onAnimationComplete={(definition) => {
        if (definition === 'closed') dialogRef.current?.close()
      }}
      // Lets the dark backdrop fade out while the box closes (see the classes below).
      data-closing={open ? undefined : ''}
      // Esc: hand the closing to the caller, so the closing animation plays.
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // Fired once the dialog has closed: after the closing animation, or straight away by the browser (Esc
      // before the visitor has clicked anything on the page skips the animation).
      onClose={() => onClose()}
      // A click on the dialog element itself, not its content, means the dark backdrop was clicked.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className={cn(
        'm-auto w-[calc(100%-2rem)] overflow-hidden rounded-2xl bg-white p-0 text-body shadow-2xl',
        'backdrop:bg-heading/60 backdrop:backdrop-blur-sm',
        'motion-safe:backdrop:animate-backdrop-in motion-safe:data-closing:backdrop:animate-backdrop-out',
        sizes[size],
      )}
    >
      {children}
    </motion.dialog>
  )
}
