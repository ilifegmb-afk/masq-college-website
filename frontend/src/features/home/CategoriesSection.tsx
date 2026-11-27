import { useState } from 'react'
import { motion } from 'motion/react'
import type { Transition } from 'motion/react'
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi'
import { AppLink, BlurFade, Section } from '@/components/ui'
import { usePrefersReducedMotion } from '@/hooks'
import { cn, easeSmooth } from '@/lib'
import type { Category } from '@/types/home'

const twoDigits = (n: number) => String(n).padStart(2, '0')

/** How the panels widen and narrow. */
const panelMove: Transition = { duration: 0.6, ease: easeSmooth }

/**
 * The disciplines (Science, Commerce, ...). On wide screens: a row of tall photo panels, one open at a time. The open
 * panel (the one under the pointer or keyboard focus; the first to begin with) widens to show its photo, name, a
 * line about it and a button; the others narrow to slim strips with a number and their name running upwards.
 * On smaller screens: a grid of tall photo cards with the name over each photo.
 *
 * Smoothness: the new widths are laid out once, and Motion's layout animation then moves the panels from their old
 * sizes to their new ones with transforms (no layout or repainting on each frame). The parts inside each panel are
 * kept at their true size while it stretches (Motion's scale correction, the `layout` prop on each part), and they
 * have fixed sizes: the photo with its shading is wider than an open panel, the text block is a fixed width.
 */
export function CategoriesSection({ categories }: { categories: Category[] }) {
  const [openId, setOpenId] = useState(categories[0]?.id)
  const reducedMotion = usePrefersReducedMotion()
  const layout = !reducedMotion

  return (
    <Section>
      {/* Wide screens: the expanding panels. */}
      <BlurFade className="hidden lg:block">
        <ul className="flex h-[22rem] gap-3">
          {categories.map((category, index) => {
            const open = category.id === openId
            return (
              <motion.li
                key={category.id}
                layout={layout}
                transition={panelMove}
                className="relative min-w-0 overflow-hidden bg-heading will-change-transform"
                style={{ flexGrow: open ? 5 : 1, flexBasis: 0, borderRadius: 16 }}
              >
                <AppLink
                  href={category.href}
                  onPointerEnter={() => setOpenId(category.id)}
                  onFocus={() => setOpenId(category.id)}
                  aria-label={`${category.label}: explore programmes`}
                  className="group absolute inset-0 block focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
                >
                  {/* The photo and its shading: one fixed-size layer, centred, wider than an open panel. */}
                  <motion.span
                    layout={layout}
                    transition={panelMove}
                    className="absolute left-1/2 top-0 block h-full w-[46rem] -translate-x-1/2 will-change-transform"
                  >
                    <img
                      src={category.imageUrl}
                      alt=""
                      loading="lazy"
                      className={cn(
                        'h-full w-full object-cover transition-transform duration-700 ease-smooth',
                        open ? 'scale-100' : 'scale-110',
                      )}
                    />
                    {/* Shade: darker at the bottom for the text when open; the whole photo dimmed when closed. */}
                    <span
                      aria-hidden
                      className={cn(
                        'absolute inset-0 bg-linear-to-t from-heading/90 via-heading/30 to-heading/10 transition-opacity duration-500',
                        open ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <span
                      aria-hidden
                      className={cn(
                        'absolute inset-0 bg-heading/60 transition-opacity duration-500',
                        open ? 'opacity-0' : 'opacity-100',
                      )}
                    />
                  </motion.span>

                  <motion.span
                    layout={layout}
                    transition={panelMove}
                    aria-hidden
                    className="absolute left-5 top-5 text-sm font-semibold tracking-widest text-white/80"
                  >
                    {twoDigits(index + 1)}
                  </motion.span>

                  {/* Closed: the name running upwards along the bottom of the strip. */}
                  <motion.span
                    layout={layout}
                    transition={panelMove}
                    aria-hidden
                    className={cn(
                      'absolute bottom-6 left-1/2 -translate-x-1/2 rotate-180 whitespace-nowrap text-lg font-semibold text-white transition-opacity duration-300 [writing-mode:vertical-rl]',
                      open ? 'opacity-0' : 'opacity-100 delay-200',
                    )}
                  >
                    {category.label}
                  </motion.span>

                  {/* Open: name, line, button (a fixed-width block, so it never re-wraps). They rise in as the
                      panel widens. */}
                  <motion.span
                    layout={layout}
                    transition={panelMove}
                    className={cn(
                      'absolute bottom-0 left-0 block w-[34rem] p-7 transition duration-500 ease-smooth',
                      open ? 'translate-y-0 opacity-100 delay-200' : 'pointer-events-none translate-y-4 opacity-0',
                    )}
                  >
                    <span className="block text-3xl font-bold text-white">{category.label}</span>
                    {category.description && (
                      <span className="mt-2 block max-w-md text-sm leading-relaxed text-white/80">{category.description}</span>
                    )}
                    <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-heading transition-colors group-hover:bg-linear-to-r group-hover:from-primary group-hover:to-secondary group-hover:text-white">
                      Explore programmes
                      <FiArrowRight aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </motion.span>
                </AppLink>
              </motion.li>
            )
          })}
        </ul>
      </BlurFade>

      {/* Smaller screens: tall photo cards with the name over the photo. */}
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:hidden">
        {categories.map((category, index) => (
          <li key={category.id}>
            <BlurFade delay={index * 0.06} className="h-full">
              <AppLink href={category.href} className="group relative block aspect-square overflow-hidden rounded-2xl">
                <img
                  src={category.imageUrl}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-105"
                />
                <span aria-hidden className="absolute inset-0 bg-linear-to-t from-heading/85 via-heading/20 to-transparent" />
                <span aria-hidden className="absolute left-3 top-3 text-xs font-semibold tracking-widest text-white/80">
                  {twoDigits(index + 1)}
                </span>
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3.5">
                  <span className="text-base font-semibold leading-tight text-white">{category.label}</span>
                  <span
                    aria-hidden
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-transform duration-300 group-hover:rotate-45"
                  >
                    <FiArrowUpRight />
                  </span>
                </span>
              </AppLink>
            </BlurFade>
          </li>
        ))}
      </ul>
    </Section>
  )
}
