import { startTransition, useEffect, useState } from 'react'
import { isSplashGone, onSplashGone } from '@/lib'

/**
 * False while the loading screen still covers the page, true once it starts to fade away.
 * Entrance animations wait for it, so visitors see them instead of them playing behind the screen.
 *
 * Every animation on the first screen starts at that moment, so the change comes as a transition: React updates
 * those parts in short slices, between which the browser can answer taps, rather than in one long block.
 * (useSyncExternalStore, the usual way to follow outside state, always updates in one block.)
 */
export function useSplashGone(): boolean {
  const [gone, setGone] = useState(isSplashGone)

  useEffect(() => {
    if (gone) return
    const markGone = () => startTransition(() => setGone(true))
    const stop = onSplashGone(markGone)
    // In case the screen went between this component's render and now: the notice above would have been missed.
    if (isSplashGone()) markGone()
    return stop
  }, [gone])

  return gone
}
