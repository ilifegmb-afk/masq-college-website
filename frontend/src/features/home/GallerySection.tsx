import { useState } from 'react'
import { FiMaximize2 } from 'react-icons/fi'
import { BlurFade, Lightbox, TextReveal } from '@/components/ui'
import type { SectionIntro } from '@/types/common'
import type { GalleryImage } from '@/types/home'

/**
 * A full-width strip of photos with the section's title written large across its middle. While the strip is hovered
 * (or a photo has keyboard focus) the title fades away, so the photos can be seen whole. Clicking a photo opens it
 * large in a popup, where visitors can step through the rest.
 */
export function GallerySection({ intro, images }: { intro: SectionIntro; images: GalleryImage[] }) {
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const photos = images.map((image) => ({ url: image.imageUrl, alt: image.alt }))

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-24">
      <div className="group/strip relative">
        <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {images.map((image, imageIndex) => (
            <li key={image.id} className="overflow-hidden">
              <BlurFade delay={(imageIndex % 6) * 0.06}>
                <button
                  type="button"
                  aria-label={`View photo: ${image.alt}`}
                  onClick={() => {
                    setIndex(imageIndex)
                    setOpen(true)
                  }}
                  className="group relative block w-full"
                >
                  <img
                    src={image.imageUrl}
                    alt=""
                    loading="lazy"
                    className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* A very light, thin line down the left edge of each photo, to tell it from its neighbour. */}
                  <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-white/50" />
                  {/* An enlarge icon over a dark tint, shown while hovered. */}
                  <span
                    aria-hidden
                    className="absolute inset-0 flex items-center justify-center bg-heading/40 text-2xl text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    <FiMaximize2 />
                  </span>
                </button>
              </BlurFade>
            </li>
          ))}
        </ul>

        <StripTitle intro={intro} />
      </div>

      <Lightbox photos={photos} index={index} onIndexChange={setIndex} open={open} onClose={() => setOpen(false)} />
    </section>
  )
}

/**
 * The title in white capitals across the middle of the strip, with no panel: a soft dark glow behind the words
 * keeps them readable on any photo. When the title ends with its `highlight` (e.g. "Our Achievements"), the words
 * before it sit above it, small and spaced out between two short rules. On hover it fades out while growing a little,
 * as if stepping aside. Clicks pass through it to the photos under it.
 */
function StripTitle({ intro }: { intro: SectionIntro }) {
  const { title, highlight } = intro
  const lead = highlight && title.endsWith(highlight) ? title.slice(0, -highlight.length).trim() : ''
  const main = lead && highlight ? highlight : title

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden px-4">
      <BlurFade delay={0.2}>
        <div className="relative isolate text-center transition duration-700 ease-smooth group-hover/strip:opacity-0 group-has-focus-visible/strip:opacity-0 motion-safe:group-hover/strip:scale-110 motion-safe:group-has-focus-visible/strip:scale-110">
          {/* The soft glow: dark in the middle, fading to nothing well before its edges, so it never reads as a box. */}
          <span
            aria-hidden
            className="absolute -inset-x-16 -inset-y-10 -z-10 bg-[radial-gradient(closest-side,rgb(20_40_107/0.65),rgb(20_40_107/0.3)_60%,transparent)]"
          />

          <h2 id="gallery-title" className="text-white [text-shadow:0_2px_8px_rgb(0_0_0/0.35)]">
            {lead && (
              <span className="mb-2 flex items-center justify-center gap-3 text-xs font-medium tracking-[0.5em] text-white/90 uppercase sm:mb-3 sm:text-sm">
                <span aria-hidden className="h-px w-8 bg-white/70 sm:w-12" />
                {/* The negative margin takes back the spacing after the last letter, so the word sits centred. */}
                <span className="-mr-[0.5em]">{lead}</span>
                <span aria-hidden className="h-px w-8 bg-white/70 sm:w-12" />
              </span>
            )}
            {/* The left padding balances the spacing after the last letter, so the word sits centred. */}
            <span className="block pl-[0.18em] text-[clamp(1.5rem,3.2vw,3rem)] leading-none font-bold tracking-[0.18em] uppercase">
              <TextReveal text={main} delay={0.3} />
            </span>
          </h2>
        </div>
      </BlurFade>
    </div>
  )
}
