import { useId, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { FiChevronLeft, FiChevronRight, FiX } from 'react-icons/fi'
import { cn, easeSmooth } from '@/lib'
import type { Photo } from '@/types/common'
import { Modal } from './Modal'

interface LightboxProps {
  photos: Photo[]
  /** Position in `photos` of the photo on show. */
  index: number
  onIndexChange: (index: number) => void
  open: boolean
  onClose: () => void
}

/** The next photo slides in from the side it comes from, while the current one slides out the other way. */
const slide: Variants = {
  enter: (direction: number) => ({ x: direction * 80, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction * -80, opacity: 0 }),
}

const roundButton =
  'absolute flex items-center justify-center rounded-full bg-white/90 text-heading shadow-md transition-colors hover:bg-white hover:text-primary'

/** A popup that shows one photo large, with buttons (and the left/right arrow keys) to step through the set. */
export function Lightbox({ photos, index, onIndexChange, open, onClose }: LightboxProps) {
  const captionId = useId()
  // 1 when moving forwards, -1 when moving backwards: decides which way the photos slide.
  const [direction, setDirection] = useState(1)
  const photo = photos[index]
  const count = photos.length

  const go = (step: 1 | -1) => {
    setDirection(step)
    onIndexChange((index + step + count) % count)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (count < 2) return
    if (event.key === 'ArrowRight') go(1)
    if (event.key === 'ArrowLeft') go(-1)
  }

  if (!photo) return null

  return (
    <Modal open={open} onClose={onClose} labelledBy={captionId} size="xl">
      <div onKeyDown={handleKeyDown}>
        <div className="relative aspect-3/2 max-h-[75vh] w-full overflow-hidden bg-heading">
          <AnimatePresence initial={false} custom={direction}>
            <motion.img
              key={photo.url}
              src={photo.url}
              alt={photo.alt}
              custom={direction}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.45, ease: easeSmooth }}
              className="absolute inset-0 h-full w-full object-contain"
            />
          </AnimatePresence>

          <button type="button" onClick={onClose} aria-label="Close" className={cn(roundButton, 'right-3 top-3 h-9 w-9 text-lg')}>
            <FiX aria-hidden />
          </button>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous photo"
                className={cn(roundButton, 'left-3 top-1/2 h-11 w-11 -translate-y-1/2 text-xl')}
              >
                <FiChevronLeft aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next photo"
                className={cn(roundButton, 'right-3 top-1/2 h-11 w-11 -translate-y-1/2 text-xl')}
              >
                <FiChevronRight aria-hidden />
              </button>
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
          <p id={captionId} className="font-medium text-heading">
            {photo.alt}
          </p>
          {count > 1 && (
            <p className="shrink-0 text-sm tabular-nums">
              {index + 1} / {count}
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}
