import type { Notice } from '@/types/common'
import type { NoticeGroup } from '@/types/home'

/**
 * Whether a notice is listed under a noticeboard group (Student, Staff, Downloads...). One that names no group is for
 * everyone: it is listed under every group, except one marked `namedOnly` (Downloads lists only what is filed under it).
 */
export function inNoticeGroup(notice: Notice, { id, namedOnly }: NoticeGroup) {
  return notice.groups ? notice.groups.includes(id) : !namedOnly
}

/** Whether a notice's title, description, tag or file names contain the search text (already lower case). */
export function noticeMatches(notice: Notice, term: string) {
  const files = notice.attachments?.map((file) => file.name).join(' ') ?? ''
  return `${notice.title} ${notice.description ?? ''} ${notice.tag ?? ''} ${files}`.toLowerCase().includes(term)
}
