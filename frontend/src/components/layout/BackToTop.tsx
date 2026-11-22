import { useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { FiArrowUp } from 'react-icons/fi'

/** How far down the page (in pixels) the visitor scrolls before the button appears. */
const SHOW_AFTER_PX = 600

/** A round button in the bottom-right corner that scrolls back to the top. It pops in once the visitor has scrolled down. */
export function BackToTop() {
  const { scrollY } = useScroll()
  const [visible, setVisible] = useState(false)

  useMotionValueEvent(scrollY, 'change', (y) => setVisible(y > SHOW_AFTER_PX))

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label="Back to top"
          // Smooth scrolling comes from index.css, which turns it off for visitors who prefer reduced motion.
          onClick={() => window.scrollTo({ top: 0 })}
          initial={{ opacity: 0, scale: 0.6, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 16 }}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.9 }}
          className="fixed bottom-6 right-6 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-r from-primary to-secondary text-xl text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <FiArrowUp aria-hidden />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
