import type { Address } from '@/types/institute'

/*
 * Making an Intl formatter is slow (far slower than using one), and these run for every date and figure on a page,
 * and on every frame of a counting figure. So each formatter is made once per locale and settings, then reused.
 */
const dateFormats = new Map<string, Intl.DateTimeFormat>()
const numberFormats = new Map<string, Intl.NumberFormat>()

function dateFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(options)
  let format = dateFormats.get(key)
  if (!format) dateFormats.set(key, (format = new Intl.DateTimeFormat(locale, options)))
  return format
}

function numberFormat(locale: string, options: Intl.NumberFormatOptions = {}): Intl.NumberFormat {
  const key = locale + JSON.stringify(options)
  let format = numberFormats.get(key)
  if (!format) numberFormats.set(key, (format = new Intl.NumberFormat(locale, options)))
  return format
}

/** Formats an ISO date (YYYY-MM-DD). UTC avoids the day shifting with the viewer's timezone. */
export function formatDate(isoDate: string, locale: string): string {
  return dateFormat(locale, { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(isoDate))
}

/**
 * An ISO date (or a yyyy-mm month) in whatever form `options` asks for, e.g. { weekday: 'long' } -> "Tuesday" or
 * { month: 'short' } -> "Dec". In UTC, like formatDate, so the day never shifts with the viewer's timezone.
 */
export function formatDateAs(isoDate: string, locale: string, options: Intl.DateTimeFormatOptions): string {
  const date = new Date(isoDate.length === 7 ? `${isoDate}-01` : isoDate)
  return dateFormat(locale, { ...options, timeZone: 'UTC' }).format(date)
}

/** Day and short month of an ISO date, for calendar-style badges, e.g. { day: "12", month: "Nov" }. */
export function formatDateParts(isoDate: string, locale: string): { day: string; month: string } {
  const parts = dateFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).formatToParts(new Date(isoDate))
  const valueOf = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ''

  return { day: valueOf('day'), month: valueOf('month') }
}

/** The month and year of an ISO date or month, e.g. "2027-01-15" or "2027-01" -> "January 2027". */
export function formatMonth(isoDate: string, locale: string): string {
  return dateFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${isoDate.slice(0, 7)}-01`))
}

/** Formats a byte count as KB or MB, e.g. 245760 -> "240 KB". */
export function formatFileSize(bytes: number, locale: string): string {
  const number = numberFormat(locale, { maximumFractionDigits: 1 })
  const megabytes = bytes / (1024 * 1024)

  return megabytes >= 1
    ? `${number.format(megabytes)} MB`
    : `${number.format(Math.max(1, Math.round(bytes / 1024)))} KB`
}

export function formatAddress(address: Address): string {
  return [
    address.line1,
    address.line2,
    `${address.city}, ${address.state} ${address.postalCode}`,
    address.country,
  ]
    .filter(Boolean)
    .join(', ')
}

export function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

/** Formats a count with the locale's digit grouping, e.g. 125000 -> "1,25,000" in en-IN. */
export function formatNumber(value: number, locale: string): string {
  return numberFormat(locale).format(value)
}

/** Formats an amount of money with no decimals, e.g. 45000 -> "₹45,000" for INR in en-IN. */
export function formatMoney(amount: number, currency: string, locale: string): string {
  return numberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
}

/** A course length in years, e.g. 1 -> "1 year", 3 -> "3 years". */
export function formatYears(years: number): string {
  return years === 1 ? '1 year' : `${years} years`
}
