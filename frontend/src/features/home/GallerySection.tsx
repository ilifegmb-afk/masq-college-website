import { useState } from 'react'
import { FiMaximize2 } from 'react-icons/fi'
import { BlurFade, Lightbox } from '@/components/ui'
import type { GalleryImage } from '@/types/home'

/** A strip of campus photos. Clicking one opens it large in a popup, where visitors can step through the rest. */
export function GallerySection({ images }: { images: GalleryImage[] }) {
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const photos = images.map((image) => ({ url: image.imageUrl, alt: image.alt }))

  return (
    <section id="gallery" aria-label="Gallery" className="scroll-mt-24">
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

      <Lightbox photos={photos} index={index} onIndexChange={setIndex} open={open} onClose={() => setOpen(false)} />
    </section>
  )
}
