/**
 * A band of light that sweeps across the college logo every few seconds and falls only on the logo itself, never on
 * its transparent corners. Put it over the logo's picture, inside a `relative` box that the picture fills.
 *
 * How it works: a white copy of the logo (the same picture, turned white by a filter) is seen through a soft
 * band-shaped window (a gradient mask). The window slides across while the copy slides back by the same amount, so the
 * copy stays in place and only the light moves. Both slides are transforms, which the graphics card plays without
 * repainting anything.
 *
 * The logo itself is not used as a CSS mask image: browsers fetch mask images under CORS, and the logo comes from the
 * admin server, which does not allow the website's address. On the live site such a mask failed to load and the light
 * never showed. A plain picture needs no permission. Off for visitors who prefer less motion.
 */
export function LogoShine({ src }: { src: string }) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
      <span className="absolute inset-0 animate-logo-shine-window opacity-70 [mask-image:linear-gradient(105deg,transparent_35%,black_50%,transparent_65%)]">
        <img src={src} alt="" decoding="async" className="absolute inset-0 size-full animate-logo-shine-hold object-contain brightness-0 invert" />
      </span>
    </span>
  )
}
