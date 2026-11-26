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

// Backend: GET /api/events (the admin's active, upcoming events)
export async function getEvents(): Promise<ListSection<EventItem>> {
  try {
    const { data } = await api.get<{ items: EventItem[] }>('/events')
    // The heading and button text stay in the frontend; only the events come from the backend.
    return { ...home.events, items: data.items }
  } catch (error) {
    console.error('Could not load events', error)
    return { ...home.events, items: [] }
  }
}

// The home page content. The hero slider and events come from the backend; the rest is still mock data.
// A failure here never breaks the site: the slider falls back to the mock slides and the events list is empty.
export async function getHome(): Promise<HomeContent> {
  const [hero, events] = await Promise.all([getHero(), getEvents()])
  return { ...home, hero, events }
}
