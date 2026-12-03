import { cn } from '@/lib'

const stroke = 'absolute h-3/4 w-2/3 transition-[width,height] duration-500 ease-smooth group-hover:h-full group-hover:w-full motion-reduce:transition-none'

/**
 * A border that is not a box: a blue line sweeps round the top-left corner and a violet one round the bottom-right,
 * each fading out towards its ends. On hover they stretch until they nearly close around the card.
 * Put it inside an element with the classes "group relative isolate".
 */
export function CornerFrame() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <span className="absolute inset-0 rounded-tl-4xl rounded-tr-lg rounded-br-4xl rounded-bl-lg bg-linear-to-br from-primary/6 via-transparent to-secondary/8" />
      <span className={cn(stroke, 'top-0 left-0 rounded-tl-4xl border-t-2 border-l-2 border-primary/70 mask-[linear-gradient(to_bottom_right,black_20%,transparent_55%)]')} />
      <span className={cn(stroke, 'right-0 bottom-0 rounded-br-4xl border-r-2 border-b-2 border-secondary/80 mask-[linear-gradient(to_top_left,black_20%,transparent_55%)]')} />
    </span>
  )
}
