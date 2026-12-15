import type { Founder } from './about'
import type { LinkItem, ListSection, Notice, SectionIntro } from './common'

export type { Notice } from './common'

export type FeatureIconName = 'heart' | 'book' | 'monitor' | 'award' | 'users' | 'globe'

/* Hero: a photo slider; a slide may carry a short text on the photo */
export interface HeroSlide {
  id: string
  imageUrl: string
  /**
   * Optional smaller copies of the photo, as an HTML `srcset` ('/a-768.webp 768w, /a-1024.webp 1024w, /a.webp 1920w'),
   * so phones and tablets download a copy the size of their screen. Without it every screen downloads `imageUrl`.
   */
  srcSet?: string
  /** Describes the photo for screen readers. */
  alt: string
  /**
   * Optional text shown on the photo, on a lightly tinted panel in the bottom-left corner: a bold line and/or a shorter
   * line under it. A slide with neither is shown as a plain photo.
   */
  title?: string
  text?: string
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

/*
 * Noticeboard: its header has two halves, the Noticeboard (one list, with a search box) and the Announcements (one
 * button per group, e.g. Student, Staff and Downloads). Each "view all" link is under the list.
 */

/** One of the Announcements half's buttons, e.g. Student or Downloads. */
export interface NoticeGroup {
  /** What announcements name in their `groups`, e.g. "student". */
  id: string
  label: string
  /**
   * Lists only the announcements filed under it, not also those for everyone (that name no group). For a group that
   * is not an audience, e.g. Downloads.
   */
  namedOnly?: boolean
}

/** Something on the college calendar for one day or a run of days, e.g. a CIA test. */
export interface DaySchedule {
  id: string
  /** Kept short, e.g. "Autonomous Exam" */
  title: string
  /** ISO date, e.g. 2026-11-23 */
  startDate: string
  /** ISO date; the same as startDate for a single day */
  endDate: string
}

export interface NoticesContent {
  /** Text of the badge on new notices. */
  newLabel: string
  /** Shown when a list has no notices. */
  emptyLabel: string
  /** Placeholder of the search box under the Announcements title, e.g. "Search announcements". */
  searchLabel: string
  /** Shown when no announcement matches the search. */
  noMatchLabel: string
  /** Text of the link at the bottom right of the card, to the open half's full list, e.g. "View All". */
  seeMoreLabel: string
  /** On phones and touch screens the list shows a few notices at a time: the button under it that shows more, e.g. "Show more". */
  showMoreLabel: string
  /** Shown at the bottom right: today's date, weekday, day order and what is on today. */
  today: {
    /** Counts the working days (Monday to Saturday) from a first day, so each can be shown as its day order. */
    dayOrder: {
      /** Word after the ordinal, e.g. "day" for "1st day". */
      label: string
      /** ISO date of day order 1 */
      startDate: string
      /** Days in one round, e.g. 6: after the 6th day comes the 1st again. */
      cycle: number
    }
    /** Shown when nothing is on today. */
    emptyLabel: string
    schedules: DaySchedule[]
  }
  /**
   * The right half of the header: every announcement, newest first, with a search box. Clicking an announcement opens
   * it in a popup with all its details.
   */
  announcements: {
    title: string
    /** Optional "view all" link shown under the list (the Announcements page). */
    action?: LinkItem
    items: Notice[]
  }
  /** The left half of the header, open at the start: the notices of the chosen group (Student, Staff, Downloads...). */
  noticeboard: {
    title: string
    /** Optional "view all" link shown under the list (the Announcements page's Noticeboard tab). */
    action?: LinkItem
    /** One button each, e.g. Student, Staff and Downloads; the first is chosen at the start. */
    groups: NoticeGroup[]
    items: Notice[]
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
  /** One line about it, shown when its panel is open. */
  description?: string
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
  /** Small heading above the title, naming what the card is, e.g. "Principal's Desk". */
  label?: string
  title: string
  /** One or two sentences, shown on the card. */
  description?: string
  imageUrl: string
  href: string
  /** Text of the card's link, e.g. "Read the message". Falls back to the section's `ctaLabel`. */
  ctaLabel?: string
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
  /** One or two sentences about the event, shown on its card. */
  description?: string
  /** Short labels shown as coloured chips, e.g. "Cultural", "Open to all". */
  tags?: string[]
  /** The kind of event, e.g. "Workshop" or "Seminar": the Category filter on the Events page. */
  category?: string
  /** The department holding it, e.g. "Commerce"; left out for college-wide events. The Department filter. */
  department?: string
  /** The event's document, e.g. its brochure PDF, offered as a button on the event's page. */
  documentUrl?: string
  /** Who can take part, one point each, e.g. "Open to all UG students", shown under Eligibility on its page. */
  eligibility?: string[]
  /** What the event offers, one bullet each, shown under Highlights on its page. */
  highlights?: string[]
  /** Photos from the event, shown in the gallery on its page (GET /api/events/:id). */
  gallery?: string[]
  /** Being streamed right now: listed under the Live filter on the home page. */
  isLive?: boolean
  /** A recording or stream of the event: listed under the Video filter on the home page. */
  videoUrl?: string
}

/* Testimonials */
export interface Testimonial {
  id: string
  name: string
  /** Shown as a tag under the photo: "Alumnus" (a man) or "Alumna" (a woman). */
  role: string
  /** The course and year, shown under the tag, e.g. "B.Com, Class of 2024". */
  details?: string
  quote: string
  /** Optional: without a photo the person is shown by their initials. */
  avatarUrl?: string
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
  /** Heading of the categories grid, shown in the section divider above it. */
  categoriesIntro: SectionIntro
  categories: Category[]
  vision: VisionContent
  programs: ListSection<Program>
  news: ListSection<Post>
  events: ListSection<EventItem>
  /** Heading above the testimonials. */
  testimonialsIntro: SectionIntro
  testimonials: Testimonial[]
  /** Where the "+N more" faces under the testimonials lead, e.g. the alumni page. */
  testimonialsLink: LinkItem
  recruiters: RecruitersContent
  /** Heading above the gallery. */
  galleryIntro: SectionIntro
  gallery: GalleryImage[]
  partners: PartnersContent
}
