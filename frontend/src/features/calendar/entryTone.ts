import type { CalendarEntry } from '@/types/calendar'

/**
 * How an entry is shown: a special day (soft gold, with a star), a holiday (light green) or anything else (brand
 * blue). A special day that is also a holiday shows as special; the holiday still tints its day green.
 */
export type EntryTone = 'special' | 'holiday' | 'event'

export const entryTone = (entry: CalendarEntry): EntryTone => (entry.special ? 'special' : entry.holiday ? 'holiday' : 'event')
