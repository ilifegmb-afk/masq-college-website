import type { SectionIntro } from './common'

/** An office visitors may want to reach directly, e.g. the Admission Office. */
export interface ContactOffice {
  id: string
  /** e.g. "Admission Office" */
  name: string
  phone?: string
  email?: string
}

/** When the office is open on some days of the week. */
export interface OfficeHours {
  /** e.g. "Monday - Friday" */
  days: string
  /** The days this covers: 0 = Sunday, 1 = Monday ... 6 = Saturday. Used for the "Open now" status. */
  weekdays: number[]
  /** 24-hour time, e.g. "09:30". Leave out opens and closes for days the office is closed. */
  opens?: string
  closes?: string
}

/**
 * The Contact Us page. The college's name, address, main phone and email are the institute's (useSite().institute);
 * this holds what only the contact page needs.
 */
export interface ContactContent {
  /** More numbers listed under the college's main phone in the Phone row, e.g. a second landline or a mobile. */
  phones?: string[]
  offices: ContactOffice[]
  hours: OfficeHours[]
  /** Time zone the hours are in, e.g. "Asia/Kolkata", so the "Open now" status is right wherever the visitor is. */
  timeZone: string
  /** A line under the hours, e.g. "Closed on Sundays and government holidays." */
  hoursNote?: string
  form: {
    title: string
    description?: string
    /** The choices in the form's Subject list. */
    subjects: string[]
  }
  map: {
    intro: SectionIntro
    /**
     * What to look up on Google Maps, e.g. a place name Google Maps knows or "10.7905,78.7047". Defaults to the college's
     * address (without its name, which Google Maps may not know).
     */
    query?: string
  }
}

/** What a visitor sends with the contact form. */
export interface Enquiry {
  name: string
  /** Optional: '' when the visitor gave none (the office then replies by phone). */
  email: string
  phone: string
  subject: string
  message: string
}
