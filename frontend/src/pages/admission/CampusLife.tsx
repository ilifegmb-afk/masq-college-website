import { BlurFade, Container, Marquee, SectionHeading } from '@/components/ui'
import type { Photo } from '@/types/common'

interface CampusLifeProps {
  /** One list of photos per row. */
  rows: Photo[][]
  description: string
}

/**
 * Campus life: rows of plain campus photos drifting slowly across the full width, each row the opposite way to the
 * one above, fading out at both edges. A row stops while the mouse is on it, and the photo under the mouse zooms in a
 * little. With reduced motion the rows stand still and wrap.
 */
export function CampusLife({ rows, description }: CampusLifeProps) {
  return (
    <section id="campus" className="scroll-mt-20 overflow-x-clip py-16 lg:py-24">
      <Container>
        <SectionHeading intro={{ title: 'Life on Our Campus', highlight: 'Campus', description }} />
      </Container>

      <BlurFade className="space-y-5 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        {rows.map((photos, rowIndex) => (
          <Marquee key={rowIndex} reverse={rowIndex % 2 === 1} pauseOnHover repeat={3} className="[--duration:70s] [--gap:1.25rem]">
            {photos.map((photo) => (
              <figure key={photo.url} className="group/photo h-48 w-72 shrink-0 overflow-hidden rounded-2xl bg-surface sm:h-60 sm:w-96">
                <img
                  src={photo.url}
                  alt={photo.alt}
                  loading="lazy"
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover/photo:scale-110"
                />
              </figure>
            ))}
          </Marquee>
        ))}
      </BlurFade>
    </section>
  )
}
