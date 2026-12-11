import { events } from '@/data/events'
import { home } from '@/data/home'
import type { ListSection } from '@/types/common'
import type { EventItem, HeroContent, HomeContent } from '@/types/home'

// For now the hero slides come from the mock data (data/home.ts), not from the backend.
export async function getHero(): Promise<HeroContent> {
  return home.hero
}

// For now the events come from the events table (data/events.ts), not from the backend.
// Later: GET /api/events (the admin's active events) and GET /api/events/:id.
export async function getEvents(): Promise<ListSection<EventItem>> {
  return { ...home.events, items: events }
}

// One event with its photos; null when there is no such event.
export async function getEvent(id: string): Promise<EventItem | null> {
  return events.find((event) => event.id === id) ?? null
}

// The home page content. All of it is mock data for now.
export async function getHome(): Promise<HomeContent> {
  const [hero, eventsSection] = await Promise.all([getHero(), getEvents()])
  return { ...home, hero, events: eventsSection }
}
