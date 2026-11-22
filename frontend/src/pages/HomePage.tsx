import { useSite } from '@/context/site-context'
import {
  AboutSection,
  CategoriesSection,
  EventsSection,
  FoundersSection,
  FlashNewsTicker,
  GallerySection,
  HeroSlider,
  NewsSection,
  NoticesSection,
  PartnersSection,
  ProgramsSection,
  RecruitersSection,
  StatsSection,
  TestimonialsSection,
} from '@/features/home'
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
      <AboutSection content={home.about} />
      <StatsSection content={home.stats} />
      <FoundersSection content={home.founders} />
      <CategoriesSection categories={home.categories} />
      <ProgramsSection content={home.programs} />
      <NewsSection content={home.news} />
      <EventsSection content={home.events} />
      <TestimonialsSection items={home.testimonials} />
      <RecruitersSection content={home.recruiters} />
      <GallerySection images={home.gallery} />
      <PartnersSection content={home.partners} />
    </>
  )
}
