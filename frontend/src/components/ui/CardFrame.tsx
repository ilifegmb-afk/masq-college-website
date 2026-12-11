/**
 * The frame of a faculty card: a white card with rounded corners, a 1px border on all sides and a soft shadow. On
 * hover the border turns blue and the shadow deepens.
 * Put it inside an element with the classes "group relative isolate"; it sits behind the content.
 */
export function CardFrame() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 rounded-xl border border-primary/20 bg-white shadow-[0_1px_2px_rgb(25_35_53/0.04),0_10px_28px_-16px_rgb(47_87_239/0.25)] transition duration-500 ease-smooth group-hover:border-primary/60 group-hover:shadow-[0_1px_2px_rgb(25_35_53/0.04),0_20px_40px_-18px_rgb(47_87_239/0.45)]"
    />
  )
}
