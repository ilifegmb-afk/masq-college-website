import type { Transition, Variants } from 'motion/react'

/*
 * Animation settings shared across the site, so everything moves in the same way.
 * They are used with Motion (https://motion.dev), e.g. <motion.div transition={{ ease: easeSmooth }}>.
 */

/** Quick start, soft landing. The same curve as --ease-smooth in index.css, which the CSS transitions use. */
export const easeSmooth = [0.22, 1, 0.36, 1] as const

/** Slow start, slow finish. For a wipe that crosses the whole screen, e.g. the hero slides. */
export const easeCurtain = [0.76, 0, 0.24, 1] as const

/** For a highlight that slides from one tab or menu item to the next (the `layoutId` pills). */
export const pillSpring: Transition = { type: 'spring', bounce: 0.15, visualDuration: 0.4 }

/**
 * For the parts of a popup that slide in one after another as it opens (see Modal).
 * Inside a <Modal>: <motion.li variants={modalItem}>...</motion.li>
 */
export const modalItem: Variants = {
  open: { opacity: 1, y: 0, transition: { duration: 0.4, ease: easeSmooth } },
  // Quicker than the popup's own closing (0.2 s), because the popup waits for its parts before it closes.
  closed: { opacity: 0, y: 12, transition: { duration: 0.15 } },
}
