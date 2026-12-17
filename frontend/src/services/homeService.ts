import { events } from '@/data/events'
import { home } from '@/data/home'
import { rememberHeroPhoto } from '@/lib/heroPhoto'
import type { ListSection } from '@/types/common'
import type { EventItem, HeroContent, HomeContent } from '@/types/home'
import { api } from './api'
import { getHomeNotices } from './noticeService'

// GET /api/banners: the admin's switched-on banners (Home Page > Banners), in the admin's order. A banner's name and
// description, when filled in, come as the slide's title and text and are shown on the photo; without them the slide
// is a plain photo. A failed request is tried once more; after that the home page shows without the slider rather than
// the whole site failing.
export async function getHero(): Promise<HeroContent> {
  let hero: HeroContent
  try {
    hero = (await api.get<HeroContent>('/banners')).data
  } catch {
    try {
      hero = (await api.get<HeroContent>('/banners')).data
    } catch (error) {
      console.error('Could not load the banners', error)
      return { slides: [] }
    }
  }

  rememberHeroPhoto(hero.slides[0]?.imageUrl)
  return hero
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

// The home page content. The hero and the noticeboard's two lists come from the backend; the rest is mock data for now.
export async function getHome(): Promise<HomeContent> {
  const [hero, eventsSection, notices] = await Promise.all([getHero(), getEvents(), getHomeNotices()])
  return {
    ...home,
    hero,
    events: eventsSection,
    notices: {
      ...home.notices,
      announcements: { ...home.notices.announcements, items: notices.announcements },
      noticeboard: { ...home.notices.noticeboard, items: notices.noticeboard },
    },
  }
}
