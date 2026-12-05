/**
 * The frame of a faculty card: a white card with rounded corners, a thin grey border and a soft shadow, with a short
 * brand-gradient bar on its left edge. On hover the border turns blue to violet, the shadow deepens and the bar
 * grows to the full height of the card.
 * Put it inside an element with the classes "group relative isolate"; it sits behind the content.
 */
export function CardFrame() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      {/* The card, its grey border and shadow. */}
      <span className="absolute inset-0 rounded-2xl bg-white shadow-[0_1px_2px_rgb(25_35_53/0.04),0_10px_28px_-16px_rgb(47_87_239/0.25)] ring-1 ring-line transition-shadow duration-500 ease-smooth group-hover:shadow-[0_1px_2px_rgb(25_35_53/0.04),0_20px_40px_-18px_rgb(47_87_239/0.45)]" />
      {/* The gradient border shown on hover: a gradient layer with its middle cut away, leaving a 1.5px ring. */}
      <span className="absolute inset-0 rounded-2xl bg-linear-to-br from-primary to-secondary p-[1.5px] opacity-0 transition-opacity duration-500 ease-smooth [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] group-hover:opacity-100" />
      {/* The accent bar on the left edge. */}
      <span className="absolute top-1/2 left-0 h-10 w-[3px] -translate-y-1/2 rounded-r-full bg-linear-to-b from-primary to-secondary transition-[height] duration-500 ease-smooth group-hover:h-[calc(100%-2rem)] motion-reduce:transition-none" />
    </span>
  )
}
