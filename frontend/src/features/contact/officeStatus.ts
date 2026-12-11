import type { OfficeHours } from '@/types/contact'

export interface OfficeStatus {
  open: boolean
  /** e.g. "Open now · closes at 4:30 pm" or "Closed now · opens Monday at 9:30 am". */
  label: string
}

const WEEKDAYS: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

/** The day of the week (0 = Sunday) and minutes since midnight at `date`, in the office's time zone. */
export function clockIn(timeZone: string, date: Date): { weekday: number; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? ''

  return { weekday: WEEKDAYS[part('weekday')] ?? 0, minutes: Number(part('hour')) * 60 + Number(part('minute')) }
}

/** A 24-hour time as the visitor's locale writes it, e.g. "16:30" -> "4:30 pm" in en-IN. */
export function formatClock(time: string, locale: string): string {
  const minutes = toMinutes(time)
  return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(
    Date.UTC(2000, 0, 1, Math.floor(minutes / 60), minutes % 60),
  )
}

const weekdayName = (weekday: number, locale: string) =>
  // 1 January 2023 was a Sunday.
  new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(Date.UTC(2023, 0, 1 + weekday))

const openOn = (hours: OfficeHours[], weekday: number) =>
  hours.find((entry) => entry.weekdays.includes(weekday) && entry.opens && entry.closes)

/** Whether the office is open at `date`, and when it closes or next opens. Holidays are not known, so not counted. */
export function officeStatus(hours: OfficeHours[], timeZone: string, locale: string, date: Date): OfficeStatus {
  const { weekday, minutes } = clockIn(timeZone, date)
  const today = openOn(hours, weekday)

  if (today?.opens && today.closes && minutes >= toMinutes(today.opens) && minutes < toMinutes(today.closes)) {
    return { open: true, label: `Open now · closes at ${formatClock(today.closes, locale)}` }
  }

  for (let ahead = 0; ahead < 8; ahead += 1) {
    const day = (weekday + ahead) % 7
    const entry = openOn(hours, day)
    if (!entry?.opens || (ahead === 0 && minutes >= toMinutes(entry.opens))) continue

    const when = ahead === 0 ? 'today' : ahead === 1 ? 'tomorrow' : weekdayName(day, locale)
    return { open: false, label: `Closed now · opens ${when} at ${formatClock(entry.opens, locale)}` }
  }

  return { open: false, label: 'Closed now' }
}
