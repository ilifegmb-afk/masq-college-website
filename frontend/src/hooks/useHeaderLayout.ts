import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import type { HeaderLayout } from '@/types/navigation'

const layouts: HeaderLayout[] = ['topbar', 'gradient', 'left', 'logos']
const storageKey = 'header-layout'

const toLayout = (value: string | null) => layouts.find((layout) => layout === value)

/**
 * The header design to show. The Home menu picks one with "?header=..." in the address; the choice is remembered
 * in this browser, so it stays while moving between pages. "gradient" until one is picked.
 */
export function useHeaderLayout(): HeaderLayout {
  const [searchParams] = useSearchParams()
  const requested = toLayout(searchParams.get('header'))
  const [saved, setSaved] = useState<HeaderLayout>(() => toLayout(localStorage.getItem(storageKey)) ?? 'gradient')

  if (requested && requested !== saved) setSaved(requested)

  useEffect(() => {
    localStorage.setItem(storageKey, saved)
  }, [saved])

  // The menu bar stays on screen while scrolling, so go up to where the new header can be seen.
  useEffect(() => {
    if (requested) window.scrollTo(0, 0)
  }, [requested])

  return requested ?? saved
}
