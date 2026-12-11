import type { Video } from '@/types/video'

/** The poster: the video's own picture if it has one, otherwise the one YouTube makes for it. */
export const thumbnailOf = (video: Video) => video.thumbnailUrl ?? `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`

/** The player's address: YouTube's privacy-friendly embed, playing at once (the visitor has just chosen the video). */
export const embedUrl = (video: Video) =>
  `https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`

/** The video on YouTube itself. */
export const watchUrl = (video: Video) => `https://www.youtube.com/watch?v=${video.youtubeId}`
