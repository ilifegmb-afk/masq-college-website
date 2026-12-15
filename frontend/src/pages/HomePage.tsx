import { lazy } from 'react'
import { useSite } from '@/context/site-context'
import {
  // AboutSection,
  // FoundersSection,
  FlashNewsTicker,
  HeroSlider,
  // NewsSection,
  NoticesSection,
} from '@/features/home'
import { RenderWhenNear } from '@/components/ui'
import { useDocumentTitle } from '@/hooks'
import { loadHomeBelowTheFold } from './pageLoaders'

// The sections below the first screen download in a file of their own (features/home/belowTheFold.ts) once the
// visitor scrolls near them, or before that in idle time (prefetchPages), so the first download carries only what the
// first screen needs. RenderWhenNear keeps their place on the page meanwhile.
const EventsSection = lazy(() => loadHomeBelowTheFold().then((m) => ({ default: m.EventsSection })))
const StatsSection = lazy(() => loadHomeBelowTheFold().then((m) => ({ default: m.StatsSection })))
const ProgramsSection = lazy(() => loadHomeBelowTheFold().then((m) => ({ default: m.ProgramsSection })))
const SectionDivider = lazy(() => loadHomeBelowTheFold().then((m) => ({ default: m.SectionDivider })))
const CategoriesSection = lazy(() => loadHomeBelowTheFold().then((m) => ({ default: m.CategoriesSection })))
const TestimonialsSection = lazy(() => loadHomeBelowTheFold().then((m) => ({ default: m.TestimonialsSection })))
const RecruitersSection = lazy(() => loadHomeBelowTheFold().then((m) => ({ default: m.RecruitersSection })))
const GallerySection = lazy(() => loadHomeBelowTheFold().then((m) => ({ default: m.GallerySection })))
const PartnersSection = lazy(() => loadHomeBelowTheFold().then((m) => ({ default: m.PartnersSection })))

export function HomePage() {
  const { home, institute } = useSite()
  useDocumentTitle(`${institute.name} | ${institute.tagline}`)

  return (
    <>
      {/* The hero is photos (some with a short text), so the page's main heading is there for screen readers and search engines. */}
      <h1 className="sr-only">{institute.name}</h1>
      {/* The flash news strip is laid over the top edge of the hero slider. With no slides (every banner switched off
          in the admin) it sits on its own above the noticeboard, on a solid backing, instead of covering it. */}
      <div className={home.hero.slides.length > 0 ? 'relative' : 'bg-heading'}>
        <FlashNewsTicker
          content={home.flashNews}
          className={home.hero.slides.length > 0 ? 'absolute inset-x-0 top-0 z-10' : undefined}
        />
        <HeroSlider content={home.hero} />
      </div>
      {/* Built just after the first paint rather than in it (under the loading screen, so nobody sees the difference):
          the browser draws the hero photo, the page's largest content, sooner. On phones this section starts on the
          first screen; on laptops it is below it. Its measured height, phones and tablets / laptops: 1165px / 717px. */}
      <RenderWhenNear estimate="h-292 lg:h-180">
        <NoticesSection content={home.notices} vision={home.vision} />
      </RenderWhenNear>

      {/* Everything below the first screen is built only as it comes near the window (RenderWhenNear), and laid out and
          painted only while it is near, so the page opens and scrolls with much less work. */}
      <RenderWhenNear>
        <EventsSection content={home.events} />
      </RenderWhenNear>

      {/* <AboutSection content={home.about} /> */}
      <RenderWhenNear>
        <StatsSection content={home.stats} />
      </RenderWhenNear>
      {/* <FoundersSection content={home.founders} /> */}
      <RenderWhenNear>
        <ProgramsSection content={home.programs} />
      </RenderWhenNear>

      <RenderWhenNear>
        {/* The categories' title over a scrolling ribbon of the discipline names. Comment out to remove. */}
        <SectionDivider
          title={home.categoriesIntro.title}
          subtitle={home.categoriesIntro.description}
          items={home.categories.map((category) => category.label)}
        />
        <CategoriesSection categories={home.categories} />
      </RenderWhenNear>

      {/* <NewsSection content={home.news} /> */}
      <RenderWhenNear>
        <TestimonialsSection intro={home.testimonialsIntro} items={home.testimonials} allLink={home.testimonialsLink} />
      </RenderWhenNear>
      <RenderWhenNear>
        <RecruitersSection content={home.recruiters} />
      </RenderWhenNear>
      <RenderWhenNear>
        <GallerySection intro={home.galleryIntro} images={home.gallery} />
      </RenderWhenNear>
      <RenderWhenNear>
        <PartnersSection content={home.partners} />
      </RenderWhenNear>
    </>
  )
}
