import type { AcademicYear, CalendarEntry } from '@/types/calendar'

/*
 * Dates are yyyy-mm-dd strings and months yyyy-mm strings throughout: they compare correctly as text, and working in
 * UTC means a date never shifts with the visitor's timezone.
 */

const pad = (value: number) => String(value).padStart(2, '0')
const utc = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`)
const isoOf = (date: Date) => date.toISOString().slice(0, 10)

/** The visitor's own date today. */
export function todayIso(): string {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function addDays(isoDate: string, days: number): string {
  const date = utc(isoDate)
  date.setUTCDate(date.getUTCDate() + days)
  return isoOf(date)
}

/** 0 for Sunday to 6 for Saturday. */
export const weekdayOf = (isoDate: string) => utc(isoDate).getUTCDay()

export const isSunday = (isoDate: string) => weekdayOf(isoDate) === 0

/** `count` months from `first`, e.g. ("2026-06", 12) -> ["2026-06", "2026-07", …, "2027-05"]. */
export function monthsFrom(first: string, count: number): string[] {
  const [year, month] = first.split('-').map(Number)
  return Array.from({ length: count }, (_, index) => isoOf(new Date(Date.UTC(year, month - 1 + index, 1))).slice(0, 7))
}

/**
 * The academic year to open: the one today falls in, otherwise the latest that has begun, otherwise the earliest
 * (`years` latest first).
 */
export function currentAcademicYear(years: AcademicYear[], today: string): AcademicYear | undefined {
  const month = today.slice(0, 7)
  return (
    years.find((year) => monthsFrom(year.firstMonth, 12).includes(month)) ??
    years.find((year) => year.firstMonth <= month) ??
    years[years.length - 1]
  )
}

/** Every date of a month, in order. */
export function daysOf(month: string): string[] {
  const [year, monthNumber] = month.split('-').map(Number)
  const count = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()
  return Array.from({ length: count }, (_, index) => `${month}-${pad(index + 1)}`)
}

export const endOf = (entry: CalendarEntry) => entry.endDate ?? entry.startDate

export const isOn = (entry: CalendarEntry, isoDate: string) => entry.startDate <= isoDate && isoDate <= endOf(entry)

/** A holiday first, as it decides whether the college is open. */
const holidayFirst = (a: CalendarEntry, b: CalendarEntry) => Number(!!b.holiday) - Number(!!a.holiday)

/** The entries that touch a month, by start date. */
export function entriesOfMonth(entries: CalendarEntry[], month: string): CalendarEntry[] {
  const days = daysOf(month)
  const first = days[0]
  const last = days[days.length - 1]
  return entries
    .filter((entry) => entry.startDate <= last && endOf(entry) >= first)
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || holidayFirst(a, b))
}

/** Each date of a month that has something on it, with its entries (a holiday first). */
export function entriesByDate(monthEntries: CalendarEntry[], month: string): Map<string, CalendarEntry[]> {
  const byDate = new Map<string, CalendarEntry[]>()
  for (const day of daysOf(month)) {
    const onDay = monthEntries.filter((entry) => isOn(entry, day)).sort(holidayFirst)
    if (onDay.length > 0) byDate.set(day, onDay)
  }
  return byDate
}
