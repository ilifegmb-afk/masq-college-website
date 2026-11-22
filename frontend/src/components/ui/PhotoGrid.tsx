import { useState } from 'react'
import { FiMaximize2 } from 'react-icons/fi'
import type { Photo } from '@/types/common'
import { Lightbox } from './Lightbox'

/** Photos in a two-column grid; a single photo fills the whole width. Clicking a photo opens it large in a popup. */
export function PhotoGrid({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {photos.map((photo, photoIndex) => (
          <button
            key={photo.url}
            type="button"
            aria-label={`View photo: ${photo.alt}`}
            onClick={() => {
              setIndex(photoIndex)
              setOpen(true)
            }}
            className="group relative block overflow-hidden rounded-2xl sm:only:col-span-2"
          >
            <img
              src={photo.url}
              alt=""
              loading="lazy"
              className="aspect-3/2 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:group-only:aspect-21/9"
            />
            {/* An enlarge icon over a light tint, shown while hovered. */}
            <span
              aria-hidden
              className="absolute inset-0 flex items-center justify-center bg-heading/30 text-2xl text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              <FiMaximize2 />
            </span>
          </button>
        ))}
      </div>

      <Lightbox photos={photos} index={index} onIndexChange={setIndex} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
