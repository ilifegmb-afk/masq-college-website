import { videos } from '@/data/videos'
import type { Video } from '@/types/video'

// For now the videos come from the mock data (data/videos.ts), not from the backend.
// Later: GET /api/videos (live streams first, then newest) and GET /api/videos/:id.
export async function getVideos(): Promise<Video[]> {
  return videos
}
