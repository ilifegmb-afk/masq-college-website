import { getVideos } from '@/services/videoService'
import { useAsync } from './useAsync'

/** Loads the videos and live streams posted on the college's YouTube channel. */
export function useVideos() {
  return useAsync(getVideos, { cacheKey: 'videos' })
}
