import type { ReactNode } from 'react'
import { FiArrowLeft } from 'react-icons/fi'
import { AppLink, BlurFade, Container } from '@/components/ui'
import { useMediaQuery } from '@/hooks'

interface DetailPageProps {
  /** The pill above the banner, back to the list the page belongs to, e.g. "All Events". */
  back: { href: string; label: string }
  /** The banner at the top (see DetailBanner). */
  banner: ReactNode
  /**
   * The column beside the main text on desktop, e.g. the other events (DetailFeed). On smaller screens it comes last,
   * after the gallery.
   */
  aside: ReactNode
  /** The photo gallery under everything, the full width of the window (see DetailGallery). */
  gallery?: ReactNode
  /** The main column: a video, the description (DetailSections)... */
  children: ReactNode
}

/**
 * The frame of a single item's page (an event, an alumni chapter): a band in the brand gradient behind the top with a
 * back button and the banner half over it (as on a department page), then the main column and, beside it on desktop,
 * a side column; then the gallery. On smaller screens, where the columns stack, the side column moves below the
 * gallery so the photos follow the main text.
 */
export function DetailPage({ back, banner, aside, gallery, children }: DetailPageProps) {
  // The same width at which the columns sit side by side (lg) and the gallery starts running sideways.
  const wide = useMediaQuery('(min-width: 1024px)')
  const asideLast = !wide && Boolean(gallery)
  const asideColumn = (
    <BlurFade delay={0.1} className="lg:border-l lg:border-line lg:pl-10">
      {aside}
    </BlurFade>
  )

  return (
    <div className="relative isolate pt-5 pb-12 lg:pt-10 lg:pb-16">
      <div aria-hidden className="dept-band absolute inset-x-0 top-0 -z-10 h-56 lg:h-72" />

      <Container>
        {/* Back to the list, above the banner's left edge; a pill like the Live and Videos links (WatchLinks). */}
        <AppLink
          href={back.href}
          className="group mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-white/80 py-1 pr-4 pl-1 text-sm font-semibold text-heading shadow-sm backdrop-blur transition-colors duration-300 hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:mb-5"
        >
          <span className="grid size-7 place-items-center rounded-full bg-linear-to-br from-primary to-secondary text-white shadow-sm shadow-primary/30">
            <FiArrowLeft aria-hidden className="transition-transform duration-300 group-hover:-translate-x-0.5 motion-reduce:transition-none" />
          </span>
          {back.label}
        </AppLink>
        {banner}
        <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          <BlurFade className="space-y-8">{children}</BlurFade>
          {!asideLast && asideColumn}
        </div>
      </Container>

      {gallery && <div className="mt-8 lg:mt-10">{gallery}</div>}
      {asideLast && <Container className="mt-12">{asideColumn}</Container>}
    </div>
  )
}
