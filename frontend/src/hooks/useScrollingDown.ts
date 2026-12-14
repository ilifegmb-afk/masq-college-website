import { useRef, useState } from 'react'
import { useMotionValueEvent, useScroll } from 'motion/react'

/** Near the top of the page nothing counts as scrolling down, so floating things show on arrival. */
const TOP_ZONE_PX = 120
/** How far the page must move one way before the direction counts, so small jitters (and the bounce at the page's
 *  ends on phones) do not flip it back and forth. */
const STEP_PX = 12

/**
 * True while the visitor is scrolling down the page, false once they scroll back up or are near the top. Floating
 * badges use it to get out of the way while someone reads down the page on a phone.
 */
export function useScrollingDown(): boolean {
  const { scrollY } = useScroll()
  const [down, setDown] = useState(false)
  // Where the direction was last decided.
  const anchor = useRef(0)

  useMotionValueEvent(scrollY, 'change', (y) => {
    if (y < TOP_ZONE_PX) {
      anchor.current = y
      setDown(false)
      return
    }
    const moved = y - anchor.current
    if (Math.abs(moved) < STEP_PX) return
    anchor.current = y
    setDown(moved > 0)
  })

  return down
}
