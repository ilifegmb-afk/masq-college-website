/** Something on the academic calendar, on one day or a run of days, e.g. an HOD meeting or the Pongal holidays. */
export interface CalendarEntry {
  id: string
  /** Kept short, because it is shown inside the day's box, e.g. "HOD Meeting" */
  title: string
  /** ISO date, e.g. 2026-12-15 */
  startDate: string
  /** ISO date of the last day of a run of days; left out for a single day. */
  endDate?: string
  /** What happens that day, shown in the day description. */
  description?: string
  /** The college is closed: the day is tinted light green, and the popup says "Holiday". */
  holiday?: boolean
  /** A special day for the college, e.g. College Day, Graduation Day or Independence Day: shown in soft gold with a
   * star. It can also be a holiday (Independence Day): the day is then tinted green and the entry is still gold. */
  special?: boolean
}

/** The calendar of one academic year (June to May). Every Sunday is a holiday; other holidays are entries. */
export interface AcademicCalendar {
  /** e.g. "2026-2027" */
  year: string
  /** The first month, as yyyy-mm, e.g. "2026-06". The calendar covers the twelve months from it. */
  firstMonth: string
  /** A short line under the calendar, e.g. that dates may change. */
  note?: string
  entries: CalendarEntry[]
}

/** An academic year that has a calendar, as offered in the year switcher. */
export type AcademicYear = Pick<AcademicCalendar, 'year' | 'firstMonth'>
