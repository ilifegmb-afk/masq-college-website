import type { Stream } from '@/types/academics'

// Streams (subject groups). Every department belongs to one of these (see departments.ts); the Academics menu
// lists the departments under them, in this order.
export const streams: Stream[] = [
  { id: 'arts', name: 'Arts' },
  { id: 'languages', name: 'Language' },
  { id: 'science', name: 'Science' },
]
