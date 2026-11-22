import { useSyncExternalStore } from 'react'
import { isSplashGone, onSplashGone } from '@/lib'

/**
 * False while the loading screen still covers the page, true once it starts to fade away.
 * Entrance animations wait for it, so visitors see them instead of them playing behind the screen.
 */
export function useSplashGone(): boolean {
  return useSyncExternalStore(onSplashGone, isSplashGone)
}
