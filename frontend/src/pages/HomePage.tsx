import { useSite } from '@/context/site-context'
import {
  // AboutSection,
  CategoriesSection,
  EventsSection,
  // FoundersSection,
  FlashNewsTicker,
  GallerySection,
  HeroSlider,
  // NewsSection,
  NoticesSection,
  PartnersSection,
  ProgramsSection,
  RecruitersSection,
  StatsSection,
  TestimonialsSection,
} from '@/features/home'
import { SectionDivider } from '@/components/ui'
import { useDocumentTitle } from '@/hooks'

export function HomePage() {
  const { home, institute } = useSite()
  useDocumentTitle(`${institute.name} | ${institute.tagline}`)

  return (
    <>
      {/* The hero is photos only, so the page's main heading is there for screen readers and search engines. */}
      <h1 className="sr-only">{institute.name}</h1>
      {/* The flash news strip is laid over the top edge of the hero slider. */}
      <div className="relative">
        <FlashNewsTicker content={home.flashNews} className="absolute inset-x-0 top-0 z-10" />
        <HeroSlider content={home.hero} />
      </div>
      <NoticesSection content={home.notices} vision={home.vision} />

      {/* Everything below the first screen is laid out and painted only as it comes near the window (render-when-near
          in index.css), so the page opens and scrolls with much less work. */}
      <div className="render-when-near">
        <EventsSection content={home.events} />
      </div>

      {/* <AboutSection content={home.about} /> */}
      <div className="render-when-near">
        <StatsSection content={home.stats} />
      </div>
      {/* <FoundersSection content={home.founders} /> */}
      <div className="render-when-near">
        <ProgramsSection content={home.programs} />
      </div>

      <div className="render-when-near">
        {/* The categories' title over a scrolling ribbon of the discipline names. Comment out to remove. */}
        <SectionDivider
          title={home.categoriesIntro.title}
          subtitle={home.categoriesIntro.description}
          items={home.categories.map((category) => category.label)}
        />
        <CategoriesSection categories={home.categories} />
      </div>

      {/* <NewsSection content={home.news} /> */}
      <div className="render-when-near">
        <TestimonialsSection intro={home.testimonialsIntro} items={home.testimonials} allLink={home.testimonialsLink} />
      </div>
      <div className="render-when-near">
        <RecruitersSection content={home.recruiters} />
      </div>
      <div className="render-when-near">
        <GallerySection intro={home.galleryIntro} images={home.gallery} />
      </div>
      <div className="render-when-near">
        <PartnersSection content={home.partners} />
      </div>
    </>
  )
}
