import { motion } from 'motion/react'
import { FaQuoteLeft } from 'react-icons/fa'
import { AppLink, BlurFade, ImageReveal, Section, SectionHeading } from '@/components/ui'
import { easeSmooth, initialsOf } from '@/lib'
import type { FoundersContent } from '@/types/home'

/**
 * The people who started the college: a row of portraits, each with their role, name, years and a saying.
 * As the row scrolls into view, a coloured rule draws itself above each founder, their portrait is uncovered from
 * the bottom up (ImageReveal), and the words fade in, founder by founder. On hover the portrait warms from
 * slightly muted to full colour and zooms in a little, and the rule lengthens.
 */
export function FoundersSection({ content }: { content: FoundersContent }) {
  const { intro, items } = content

  return (
    <Section id="founders">
      <SectionHeading intro={intro} />

      <ul className="grid gap-12 md:grid-cols-3 md:gap-8">
        {items.map((founder, index) => {
          const delay = index * 0.15

          return (
            <li key={founder.id}>
              <figure className="group flex h-full flex-col">
                {/* The rule draws itself from the left, then lengthens on hover. */}
                <motion.div
                  aria-hidden
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.8, delay, ease: easeSmooth }}
                  className="h-1 w-16 origin-left rounded-full bg-linear-to-r from-primary to-secondary transition-[width] duration-500 ease-smooth group-hover:w-28"
                />

                {founder.photoUrl ? (
                  <ImageReveal
                    src={founder.photoUrl}
                    delay={delay}
                    className="mt-5 aspect-square rounded-2xl bg-surface shadow-lg"
                    // Faces sit in the upper part of the portraits, so keep them in frame.
                    imageClassName="object-[50%_25%] grayscale-[35%] transition-[filter,scale] duration-700 ease-smooth group-hover:scale-105 group-hover:grayscale-0"
                  />
                ) : (
                  <div
                    aria-hidden
                    className="mt-5 flex aspect-square items-center justify-center rounded-2xl bg-linear-to-br from-heading via-heading to-primary text-6xl font-bold tracking-widest text-white/90"
                  >
                    {initialsOf(founder.name)}
                  </div>
                )}

                <BlurFade delay={0.35 + delay}>
                  <figcaption className="mt-6">
                    <p className="text-xs font-semibold uppercase tracking-widest text-primary">{founder.role}</p>
                    <p className="mt-2 text-xl font-semibold text-heading">
                      <AppLink href="/about/founders" className="transition-colors hover:text-primary">
                        {founder.name}
                      </AppLink>
                    </p>
                    {founder.years && <p className="mt-0.5 text-sm">{founder.years}</p>}
                  </figcaption>
                </BlurFade>

                <BlurFade delay={0.5 + delay} className="mt-auto">
                  <blockquote className="mt-5 flex gap-3 border-t border-line pt-5">
                    <FaQuoteLeft aria-hidden className="mt-1 shrink-0 text-primary/40" />
                    <p className="leading-relaxed text-heading">{founder.quote}</p>
                  </blockquote>
                </BlurFade>
              </figure>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
