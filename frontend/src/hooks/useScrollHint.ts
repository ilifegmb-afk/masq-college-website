import { useEffect, useState } from 'react'
import type { CSSProperties, RefObject } from 'react'

/** How far each edge fades out: wider on the right, where the hint (ScrollHint) sits over it. */
const START_FADE = '1.5rem'
const END_FADE = '3rem'

/**
 * For a row that scrolls sideways (tabs, chips, links): whether more of it is hidden past the right edge (`more`, for
 * ScrollHint), and a mask that fades out each edge with something hidden past it (`fade`, for the row's style).
 * Follows scrolling, resizing and the row's items changing. A row that fits shows neither.
 */
export function useScrollHint(ref: RefObject<HTMLElement | null>): { more: boolean; fade?: CSSProperties } {
  const [edges, setEdges] = useState({ start: false, end: false })

  useEffect(() => {
    const row = ref.current
    if (!row) return

    const update = () => {
      // A couple of pixels of slack: rounding can leave a scrolled-to-the-end row a fraction short of the end.
      const start = row.scrollLeft > 2
      const end = row.scrollWidth - row.clientWidth - row.scrollLeft > 2
      setEdges((old) => (old.start === start && old.end === end ? old : { start, end }))
    }

    // The row's own size and its items' (they change width as the font loads or as items come and go).
    const resize = new ResizeObserver(update)
    const watchItems = () => {
      resize.observe(row)
      for (const item of row.children) resize.observe(item)
    }
    const items = new MutationObserver(() => {
      watchItems()
      update()
    })

    watchItems()
    items.observe(row, { childList: true })
    row.addEventListener('scroll', update, { passive: true })
    update()
    return () => {
      resize.disconnect()
      items.disconnect()
      row.removeEventListener('scroll', update)
    }
  }, [ref])

  const { start, end } = edges
  const mask =
    start && end
      ? `linear-gradient(to right, transparent, #000 ${START_FADE}, #000 calc(100% - ${END_FADE}), transparent)`
      : start
        ? `linear-gradient(to right, transparent, #000 ${START_FADE})`
        : end
          ? `linear-gradient(to right, #000 calc(100% - ${END_FADE}), transparent)`
          : undefined

  return { more: end, fade: mask ? { maskImage: mask, WebkitMaskImage: mask } : undefined }
}
