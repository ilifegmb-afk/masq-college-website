import type { ReactNode } from 'react'
import { BackToTop } from './BackToTop'
import { Footer } from './Footer'
import { ScrollManager } from './ScrollManager'
import { StandaloneHeader } from './StandaloneHeader'
import type { StandaloneHeaderProps } from './StandaloneHeader'

interface StandaloneLayoutProps extends StandaloneHeaderProps {
  /** The page's sections. Each one with an id can be reached from the header's links. */
  children: ReactNode
}

/**
 * The frame of a standalone page (Alumni, Admission): its own simple header instead of the college header, then the
 * page, the college footer and the back-to-top button. Render it once the page's content has loaded, so a link to
 * one of its sections (e.g. /alumni#chapters) finds the section and the header can follow the sections.
 */
export function StandaloneLayout({ children, ...header }: StandaloneLayoutProps) {
  return (
    <>
      <ScrollManager />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-primary focus:shadow-lg"
      >
        Skip to content
      </a>
      <StandaloneHeader {...header} />
      <main id="main">{children}</main>
      <Footer />
      <BackToTop />
    </>
  )
}
