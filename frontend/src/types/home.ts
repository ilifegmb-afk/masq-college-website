import type { Founder } from './about'
import type { LinkItem, ListSection, Notice, SectionIntro } from './common'

export type { Notice } from './common'

export type FeatureIconName = 'heart' | 'book' | 'monitor' | 'award' | 'users' | 'globe'

/* Hero: a photo-only slider */
export interface HeroSlide {
  id: string
  imageUrl: string
  /** Describes the photo for screen readers (the slider has no other text). */
  alt: string
  /** Position in the slider (0 first). The backend sends slides already sorted by it. */
  order?: number
}

export interface HeroContent {
  slides: HeroSlide[]
}

/* Flash news ticker (runs across the top of the hero) */
export interface FlashNewsItem {
  id: string
  text: string
  href?: string
}

export interface FlashNewsContent {
  /** Name of the strip for screen readers, e.g. "Flash News" (not shown on screen). */
  label: string
  items: FlashNewsItem[]
}

/* Noticeboard: announcements are its first tab, then the notice categories. Each "view all" link is a button under the list. */

export interface NoticeCategory {
  id: string
  label: string
  items: Notice[]
}

export interface NoticesContent {
  /** Text of the badge on new notices. */
  newLabel: string
  /** Shown when a list has no notices. */
  emptyLabel: string
  announcements: {
    title: string
    /** Optional "view all" link shown under the list. */
    action?: LinkItem
    items: Notice[]
  }
  noticeboard: {
    title: string
    /** Optional "view all" link shown under the list. */
    action?: LinkItem
    categories: NoticeCategory[]
  }
}

/* About */
export interface AboutFeature {
  id: string
  icon: FeatureIconName
  label: string
}

export interface AboutContent {
  title: string
  description: string
  imageUrl: string
  videoUrl: string
  features: AboutFeature[]
}

/* College in numbers */
export type StatIconName = 'students' | 'faculty' | 'departments' | 'programmes'

export interface StatItem {
  id: string
  icon: StatIconName
  value: number
  /** Shown right after the number, e.g. "+" for "3,500+". */
  suffix?: string
  /** Sentence case, e.g. "Students studying". */
  label: string
}

export interface StatsContent {
  intro: SectionIntro
  items: StatItem[]
}

/* Categories */
export interface Category {
  id: string
  label: string
  imageUrl: string
  href: string
}

/* Vision / mission tabs (shown beside the noticeboard) */
export interface VisionTab {
  id: string
  /** The tab's label, e.g. "Vision". */
  title: string
  summary: string
  imageUrl: string
}

export interface VisionContent {
  intro: SectionIntro
  tabs: VisionTab[]
}

/* Founders (shown on the home page; the full story is on the About page) */
export interface FoundersContent {
  intro: SectionIntro
  items: Founder[]
}

/* Programs */
export interface Program {
  id: string
  title: string
  /** One or two sentences about the programme, shown on its card. */
  description?: string
  imageUrl: string
  href: string
}

/* News */
export interface Post {
  id: string
  title: string
  excerpt: string
  imageUrl: string
  href: string
}

/* Events */
export interface EventItem {
  id: string
  title: string
  href: string
  imageUrl: string
  /** ISO date, e.g. 2027-01-15 */
  date: string
  time?: string
  location: string
}

/* Testimonials */
export interface Testimonial {
  id: string
  name: string
  role: string
  quote: string
  avatarUrl: string
  rating: number
}

/* Gallery */
export interface GalleryImage {
  id: string
  imageUrl: string
  alt: string
}

/* Recruiters */
export interface Recruiter {
  id: string
  name: string
  logoUrl: string
}

export interface RecruitersContent {
  intro: SectionIntro
  items: Recruiter[]
}

/* Partners */
export interface Partner {
  id: string
  name: string
  logoUrl?: string
  href?: string
}

export interface PartnersContent {
  title: string
  items: Partner[]
}

export interface HomeContent {
  hero: HeroContent
  flashNews: FlashNewsContent
  notices: NoticesContent
  about: AboutContent
  stats: StatsContent
  founders: FoundersContent
  categories: Category[]
  vision: VisionContent
  programs: ListSection<Program>
  news: ListSection<Post>
  events: ListSection<EventItem>
  testimonials: Testimonial[]
  recruiters: RecruitersContent
  gallery: GalleryImage[]
  partners: PartnersContent
}
