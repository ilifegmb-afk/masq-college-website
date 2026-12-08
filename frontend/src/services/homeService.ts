import { isAxiosError } from 'axios'
import { home } from '@/data/home'
import type { ListSection } from '@/types/common'
import type { EventItem, HeroContent, HomeContent } from '@/types/home'
import { api } from './api'

// Backend: GET /api/banners (the admin's banners)
export async function getHero(): Promise<HeroContent> {
  try {
    const { data } = await api.get<HeroContent>('/banners')
    // No banner uploaded yet: keep the mock slides so the slider is never empty.
    return data.slides.length > 0 ? data : home.hero
  } catch (error) {
    console.error('Could not load banners', error)
    return home.hero
  }
}

const sampleTags = [
  ['Conference', 'Science', 'Open to all'],
  ['Workshop', 'Tamil', 'Career'],
  ['Seminar', 'Research', 'International'],
]

// TEMPORARY: sample photos for events that have none, to preview the gallery on the event's page. Remove this (and
// the sampleGallery use in getEvent) once the admin can upload event photos.
const sampleGallery = [
  '/images/gallery/g1.jpg',
  '/images/events/cultural-fest.jpg',
  '/images/gallery/g2.jpg',
  '/images/events/science-expo.jpg',
  '/images/gallery/g3.jpg',
  '/images/events/career-workshop.jpg',
  '/images/gallery/g4.jpg',
  '/images/gallery/g5.jpg',
  '/images/events/alumni-meet.jpg',
  '/images/gallery/g6.jpg',
]

// TEMPORARY: sample eligibility for events that have none, to preview the Eligibility tab on the event's page.
// Remove this (and its use in getEvent) once the admin can add eligibility.
const sampleEligibility = [
  'Open to all undergraduate and postgraduate students of the college.',
  'Students from other colleges may take part with a letter from their institution.',
  'Registration is required; seats are limited and given in the order of registration.',
  'Participants must carry their college ID card on the day of the event.',
]

// TEMPORARY: sample tags for events that have none, to preview the chips. Picked by the event's id, so its card and
// its page show the same ones. Remove this (and sampleTags above) once the admin can add tags.
function withSampleTags(event: EventItem): EventItem {
  if (event.tags?.length) return event
  const pick = [...event.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % sampleTags.length
  return { ...event, tags: sampleTags[pick] }
}

// Backend: GET /api/events (the admin's active, upcoming events)
export async function getEvents(): Promise<ListSection<EventItem>> {
  try {
    const { data } = await api.get<{ items: EventItem[] }>('/events')
    // The heading and button text stay in the frontend; only the events come from the backend.
    return { ...home.events, items: data.items.map(withSampleTags) }
  } catch (error) {
    console.error('Could not load events', error)
    return { ...home.events, items: [] }
  }
}

// Backend: GET /api/events/:id (one active event, also after it has passed, with its photos). Null when the
// backend has no such event; any other failure is passed on, so the page can say something went wrong.
export async function getEvent(id: string): Promise<EventItem | null> {
  try {
    const { data } = await api.get<EventItem>(`/events/${encodeURIComponent(id)}`)
    const event = withSampleTags(data)
    return {
      ...event,
      eligibility: event.eligibility?.length ? event.eligibility : sampleEligibility,
      gallery: event.gallery?.length ? event.gallery : sampleGallery,
    }
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}

// The home page content. The hero slider and events come from the backend; the rest is still mock data.
// A failure here never breaks the site: the slider falls back to the mock slides and the events list is empty.
export async function getHome(): Promise<HomeContent> {
  const [hero, events] = await Promise.all([getHero(), getEvents()])
  return { ...home, hero, events }
}
