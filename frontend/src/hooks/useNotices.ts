import { getAnnouncements, getNoticeboard } from '@/services/noticeService'
import type { NoticeList } from '@/services/noticeService'
import { useAsync } from './useAsync'

/** Loads every switched-on announcement, or every switched-on notice (expired ones too), for the Announcements page. */
export function useNotices(list: NoticeList) {
  return useAsync(list === 'noticeboard' ? getNoticeboard : getAnnouncements, { cacheKey: `notices:${list}` })
}
