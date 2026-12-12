import { Suspense, startTransition, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router'

/** How far ahead of the window (px) a part is built, so it is ready before it scrolls into view. */
const AHEAD_PX = 500

/**
 * A part further down a long page, built only when the visitor scrolls near it. Until then it is an empty block of
 * the estimated height (`estimate`; by default 800px, as in the render-when-near CSS utility). Built once, it stays, and the browser still
 * skips laying it out and painting it while it is off screen (render-when-near).
 *
 * So opening the page builds only its first screen: much less work for a phone before the page responds to taps
 * (PageSpeed's Total Blocking Time). The children may be `lazy` components: the empty block stays until their code
 * has arrived. An address with a #section builds every part straight away, so the section it names appears to
 * scroll to (see ScrollManager).
 */
export function RenderWhenNear({
  estimate = 'h-200',
  children,
}: {
  /**
   * Height classes for the empty block, close to the part's real height. A much shorter block would pull the parts
   * below it near the window, and they would be built straight away too.
   */
  estimate?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { hash } = useLocation()
  const [built, setBuilt] = useState(false)

  // Built in this same render (not after it), so the section is on its way as soon as the address names it.
  if (hash !== '' && !built) setBuilt(true)

  useEffect(() => {
    const element = ref.current
    if (built || !element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        // A transition: React builds the part in short slices, so scrolling stays smooth, and keeps the empty block
        // until lazy code inside has arrived.
        if (entry.isIntersecting) startTransition(() => setBuilt(true))
      },
      { rootMargin: `${AHEAD_PX}px 0px` },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [built])

  return (
    <div ref={ref} className={built ? 'render-when-near' : estimate}>
      {built && <Suspense fallback={<div className={estimate} />}>{children}</Suspense>}
    </div>
  )
}
