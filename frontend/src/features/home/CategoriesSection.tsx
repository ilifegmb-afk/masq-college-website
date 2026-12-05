import { useState } from 'react'
import { motion } from 'motion/react'
import type { Transition } from 'motion/react'
import { FiArrowRight } from 'react-icons/fi'
import { AppLink, BlurFade, Section } from '@/components/ui'
import { usePrefersReducedMotion } from '@/hooks'
import { cn, easeSmooth } from '@/lib'
import type { Category } from '@/types/home'

/** How the panels widen and narrow. */
const panelMove: Transition = { duration: 0.6, ease: easeSmooth }

/**
 * The college facilities (Library, Transport, ...). On wide screens: a row of tall photo panels, one open at a time. The open
 * panel (the one under the pointer or keyboard focus; the first to begin with) widens to show its photo with its
 * name, a line about it and a button; the others narrow to slim strips with their name running upwards.
 * On smaller screens: a grid of photo cards with the name over each photo.
 * The photos are shown plain, with no overlay across them: only the text sits on a lightly tinted panel, so it reads
 * on any photo while the rest of the photo stays clear.
 *
 * Smoothness: the new widths are laid out once, and Motion's layout animation then moves the panels from their old
 * sizes to their new ones with transforms (no layout or repainting on each frame). The parts inside each panel are
 * kept at their true size while it stretches (Motion's scale correction, the `layout` prop on each part), and they
 * have fixed sizes: the photo is wider than an open panel, the text panel is a fixed width.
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
          {categories.map((category) => {
            const open = category.id === openId
            return (
              <motion.li
                key={category.id}
                layout={layout}
                transition={panelMove}
                className="relative min-w-0 overflow-hidden bg-surface will-change-transform"
                style={{ flexGrow: open ? 5 : 1, flexBasis: 0, borderRadius: 16 }}
              >
                <AppLink
                  href={category.href}
                  onPointerEnter={() => setOpenId(category.id)}
                  onFocus={() => setOpenId(category.id)}
                  aria-label={`${category.label}: view details`}
                  className="group absolute inset-0 block focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary"
                >
                  {/* The photo, plain: one fixed-size layer, centred, wider than an open panel. */}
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
                  </motion.span>

                  {/* Closed: the name running upwards on a slim, lightly tinted tab at the bottom of the strip. */}
                  <motion.span
                    layout={layout}
                    transition={panelMove}
                    aria-hidden
                    className={cn(
                      'absolute bottom-4 left-1/2 -translate-x-1/2 rotate-180 whitespace-nowrap rounded-md bg-heading/40 px-1.5 py-3 text-sm font-semibold tracking-wide text-white transition-opacity duration-300 [writing-mode:vertical-rl]',
                      open ? 'opacity-0' : 'opacity-100 delay-200',
                    )}
                  >
                    {category.label}
                  </motion.span>

                  {/* Open: name, line and button on a lightly tinted panel in the bottom-left corner (a fixed width,
                      so it never re-wraps), the rest of the photo left clear. It rises in as the panel widens. */}
                  <motion.span
                    layout={layout}
                    transition={panelMove}
                    className={cn(
                      'absolute bottom-5 left-5 block w-[24rem] rounded-xl bg-heading/40 p-5 transition duration-500 ease-smooth',
                      open ? 'translate-y-0 opacity-100 delay-200' : 'pointer-events-none translate-y-4 opacity-0',
                    )}
                  >
                    <span className="block text-2xl font-bold text-white">{category.label}</span>
                    {category.description && (
                      <span className="mt-1.5 block text-sm leading-relaxed text-white/90">{category.description}</span>
                    )}
                    <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-heading transition-colors group-hover:bg-linear-to-r group-hover:from-primary group-hover:to-secondary group-hover:text-white">
                      View details
                      <FiArrowRight aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </motion.span>
                </AppLink>
              </motion.li>
            )
          })}
        </ul>
      </BlurFade>

      {/* Smaller screens: photo cards with the name on a lightly tinted bar along the bottom of the photo. */}
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:hidden">
        {categories.map((category, index) => (
          <li key={category.id}>
            <BlurFade delay={index * 0.06} className="h-full">
              <AppLink href={category.href} className="group relative block aspect-square overflow-hidden rounded-2xl bg-surface">
                <img
                  src={category.imageUrl}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-105"
                />
                <span className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 rounded-lg bg-heading/40 px-3 py-2">
                  <span className="min-w-0 truncate text-sm font-semibold text-white">{category.label}</span>
                  <FiArrowRight aria-hidden className="shrink-0 text-white transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </AppLink>
            </BlurFade>
          </li>
        ))}
      </ul>
    </Section>
  )
}
