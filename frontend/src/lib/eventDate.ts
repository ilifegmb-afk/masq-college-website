/** Days from today to an ISO date: 0 today, 1 tomorrow, negative once it has passed. */
export function daysUntil(isoDate: string): number {
  const [year, month, day] = isoDate.split('-').map(Number)
  const eventDay = new Date(year, month - 1, day)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((eventDay.getTime() - today.getTime()) / 86_400_000)
}

/** "Today", "Tomorrow" or "In 5 days"; nothing for a date that has passed. */
export function countdown(days: number): string | null {
  if (days < 0) return null
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  return `In ${days} days`
}
