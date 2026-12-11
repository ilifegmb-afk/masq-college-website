/** A video or live stream the college posts on its YouTube channel, shown on the Videos page and played in the site. */
export interface Video {
  id: string
  title: string
  /** The YouTube video id (the part after "v=" in the video's address). A live stream has its own id too. */
  youtubeId: string
  /** ISO date it was posted (or started, for a live stream). */
  date: string
  /** Being streamed right now: shown first, with a red "Live" badge. */
  isLive?: boolean
  description?: string
  /** The kind of video, e.g. "Ceremony" or "Sports". */
  category?: string
  /** Length, e.g. "12:40"; left out for a live stream. */
  duration?: string
  /** The poster. Without one, the picture YouTube makes for the video is used. */
  thumbnailUrl?: string
  /** The event it is from, linked from the video's page (an id in data/events.ts). */
  eventId?: string
}
