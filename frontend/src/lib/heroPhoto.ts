/** Where the first hero photo's address is kept between visits. index.html reads the same key. */
const HERO_PHOTO_KEY = 'hero-photo'

/**
 * Remembers the first hero slide's photo (from the backend), so on the next visit index.html can start downloading it
 * alongside the site's code, before the banners have even been asked for. The hero photo is the largest thing on the
 * home page's first screen, so the sooner it arrives the sooner the page looks ready. With no slides it is forgotten.
 */
export function rememberHeroPhoto(imageUrl: string | undefined) {
  try {
    if (imageUrl) localStorage.setItem(HERO_PHOTO_KEY, imageUrl)
    else localStorage.removeItem(HERO_PHOTO_KEY)
  } catch {
    // Storage may be off (private mode); the next visit then waits for the banners as this one did.
  }
}
