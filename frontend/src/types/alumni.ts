import type { Photo } from './common'

/** The top of the Alumni page: a short welcome, the headline figures and a globe with the college and its chapters. */
export interface AlumniHero {
  /** Small line above the title, e.g. "Alumni Association". */
  eyebrow: string
  title: string
  /** A part of the title shown in the brand colour, e.g. "always family". */
  highlight?: string
  description: string
  /** [latitude, longitude] of the college, its dot on the globe. */
  campusLocation: [number, number]
  /** How many former students are members, e.g. "12,000+". */
  members: string
  /** Year the association started, e.g. "1995". */
  founded: string
}

/** The "About the Alumni Network" section. */
export interface AlumniAbout {
  paragraphs: string[]
  aims: string[]
  activities: string[]
  image: Photo
}

/** The "Register" section beside the form. */
export interface AlumniRegisterContent {
  description: string
  /** What members get, one point each. */
  benefits: string[]
}

/** The Alumni page text. The section titles are fixed in the page; these are the words under them. */
export interface AlumniContent {
  hero: AlumniHero
  about: AlumniAbout
  intros: {
    members: string
    events: string
    chapters: string
    notable: string
  }
  register: AlumniRegisterContent
}

/** An office bearer or committee member of the alumni association. */
export interface AlumniMember {
  id: string
  name: string
  /** e.g. "President" */
  role: string
  /** Course and year of passing, e.g. "B.Com., 1995" */
  batch: string
  occupation: string
}

/** A former student the college is proud of. */
export interface NotableAlumnus {
  id: string
  name: string
  batch: string
  /** What they are known for, e.g. "IAS officer". */
  achievement: string
  photoUrl?: string
  /** A sentence or two in their own words about their time at the college. */
  quote?: string
}

/** A group of alumni in one city or country. */
export interface AlumniChapter {
  id: string
  name: string
  country: string
  coordinator: string
  /** Year the chapter started. */
  since: string
  email?: string
  /** A photo of the city, shown on the chapter's card and behind its page's banner. */
  image: Photo
  /** [latitude, longitude] of the city, its dot on the globe. */
  location: [number, number]
  /** How many members, e.g. "450+". Shown on the chapter's page. */
  members?: string
  /** How often and where the chapter meets, e.g. "Every quarter, in Anna Nagar". */
  meets?: string
  /** About the chapter, for its page; a blank line between paragraphs. */
  description?: string
  /** What the chapter does, one point each. */
  activities?: string[]
  /** Who can join, one point each. */
  joining?: string[]
  /** Photos from the chapter's meetings, shown in the gallery on its page. */
  gallery?: string[]
}

/** Everything the Alumni page shows. */
export interface AlumniDetail {
  content: AlumniContent
  members: AlumniMember[]
  notable: NotableAlumnus[]
  chapters: AlumniChapter[]
}

/** What a former student sends with the registration form. */
export interface AlumniRegistration {
  name: string
  email: string
  phone: string
  /** e.g. "B.Com." */
  programme: string
  /** Four digits, e.g. "2015". */
  yearOfPassing: string
  /** Current job or organisation. Optional. */
  occupation: string
  /** Where they live now. Optional. */
  city: string
  /** The id of the chapter they want to join, or "" if none. */
  chapter: string
}
