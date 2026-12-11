/**
 * Shortest time the loading screen stays up (counted from the start of page load), so it never just flashes on a
 * fast connection. Kept short: every entrance animation waits for the screen to go.
 */
const MIN_VISIBLE_MS = 400
/** Longest the loading screen waits for the site font. After that the page shows anyway (in the fallback font). */
const FONT_TIMEOUT_MS = 800
/** Time for the browser to redraw the page in the font once it has arrived. */
const REDRAW_MS = 150
/** Same length as the fade-out transition on #splash in index.html. */
const FADE_MS = 300

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

// Start downloading the site font (Poppins, see --font-sans in index.css) in every weight the site uses
// as soon as this file loads. Otherwise the text switches font, and jumps, just after the screen fades.
const fontDownloads = Promise.all(
  ['400', '500', '600', '700'].map((weight) => document.fonts.load(`${weight} 1em Poppins`)),
).catch(() => {}) // If the font cannot load, the page simply uses the fallback font.

let hiding = false

// Whether the loading screen has started to fade away (or was not there), and who wants to know when it does.
let gone = !document.getElementById('splash')
const goneListeners = new Set<() => void>()

/** True once the loading screen has started to fade away. Entrance animations wait for it (see useSplashGone). */
export function isSplashGone() {
  return gone
}

/** Calls `listener` when the loading screen starts to fade away. Returns a function that stops listening. */
export function onSplashGone(listener: () => void) {
  goneListeners.add(listener)
  return () => {
    goneListeners.delete(listener)
  }
}

/** Where the logo and favicon addresses are kept between visits. index.html reads the same key. */
const BRAND_KEY = 'site-brand'

/**
 * Puts the institute's logo (from the backend) on the loading screen and its favicon in the browser tab, and remembers
 * both, so the next visit's loading screen can show them before the site's code has even loaded (see index.html).
 */
export function showBrand(logoUrl: string, faviconUrl: string) {
  const logo = document.querySelector<HTMLImageElement>('#splash .splash-logo')
  if (logo && logo.getAttribute('src') !== logoUrl) logo.src = logoUrl

  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (icon) {
    icon.removeAttribute('type') // The admin's file may be any image type.
    icon.href = faviconUrl
  }

  try {
    localStorage.setItem(BRAND_KEY, JSON.stringify({ logoUrl, faviconUrl }))
  } catch {
    // Storage may be off (private mode); the next visit then waits for the backend as this one did.
  }
}

/** Fades out the loading screen (the college logo in index.html) once the site font has arrived, then removes it. */
export function hideSplash() {
  const splash = document.getElementById('splash')
  if (!splash || hiding) return
  hiding = true

  const minimumTime = wait(MIN_VISIBLE_MS - performance.now())
  // The downloads, then the page redrawn in the font (document.fonts.ready + a moment), but never longer than the timeout.
  const fontReady = fontDownloads.then(() => document.fonts.ready).then(() => wait(REDRAW_MS))
  const font = Promise.race([fontReady, wait(FONT_TIMEOUT_MS)])

  Promise.all([minimumTime, font]).then(() => {
    splash.classList.add('splash-hidden')
    gone = true
    goneListeners.forEach((listener) => listener())
    window.setTimeout(() => splash.remove(), FADE_MS)
  })
}
