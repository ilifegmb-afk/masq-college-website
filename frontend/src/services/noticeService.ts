import type { Notice } from '@/types/common'
import { api, apiUrl } from './api'

/** Which list a notice is from: the admin's Announcements or its Noticeboard. */
export type NoticeList = 'announcements' | 'noticeboard'

/** Gives each notice's document its download link (the backend sends the file saved under its own name). */
const withDownloads = (list: NoticeList, notices: Notice[]): Notice[] =>
  notices.map((notice) =>
    notice.attachments
      ? {
          ...notice,
          attachments: notice.attachments.map((file) => ({
            ...file,
            downloadUrl: apiUrl(`/notices/${list}/${notice.id}/document`),
          })),
        }
      : notice,
  )

// GET /api/notices/home: the notices the admin ticked "Show on home page", switched on and not expired, newest first.
// A failed request is tried once more; after that the noticeboard shows empty rather than the whole site failing.
export async function getHomeNotices(): Promise<Record<NoticeList, Notice[]>> {
  let lists: Record<NoticeList, Notice[]>
  try {
    lists = (await api.get<Record<NoticeList, Notice[]>>('/notices/home')).data
  } catch {
    try {
      lists = (await api.get<Record<NoticeList, Notice[]>>('/notices/home')).data
    } catch (error) {
      console.error('Could not load the notices', error)
      return { announcements: [], noticeboard: [] }
    }
  }

  return {
    announcements: withDownloads('announcements', lists.announcements),
    noticeboard: withDownloads('noticeboard', lists.noticeboard),
  }
}

// GET /api/notices/announcements: every switched-on announcement, expired ones too, newest first.
export async function getAnnouncements(): Promise<Notice[]> {
  const { data } = await api.get<{ items: Notice[] }>('/notices/announcements')
  return withDownloads('announcements', data.items)
}

/** Where an announcement search looks: every switched-on announcement (the Announcements page), or the home page's. */
export type AnnouncementScope = 'all' | 'home'

// GET /api/notices/announcements?search=: the announcements whose title, description or file name contain the text,
// newest first; with home=true only the home page's.
export async function searchAnnouncements(text: string, scope: AnnouncementScope): Promise<Notice[]> {
  const params = new URLSearchParams({ search: text })
  if (scope === 'home') params.set('home', 'true')
  const { data } = await api.get<{ items: Notice[] }>(`/notices/announcements?${params}`)
  return withDownloads('announcements', data.items)
}

// GET /api/notices/noticeboard: every switched-on notice, expired ones too, newest first.
export async function getNoticeboard(): Promise<Notice[]> {
  const { data } = await api.get<{ items: Notice[] }>('/notices/noticeboard')
  return withDownloads('noticeboard', data.items)
}
