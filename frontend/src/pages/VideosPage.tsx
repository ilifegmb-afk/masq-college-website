import { useParams, useSearchParams } from 'react-router'
import { FullPageMessage, PageHeader, Section } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { VideoGrid, VideoWatch } from '@/features/videos'
import { useDocumentTitle, useVideos } from '@/hooks'
import { NotFoundPage } from './NotFoundPage'

/**
 * /videos - the videos and live streams the college posts on YouTube, as a grid with All, Live and Videos pills
 * (/videos?filter=live opens on Live). /videos/:id plays one in the site, with the others beside it. The videos are
 * loaded with GET /api/videos.
 */
export function VideosPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { institute } = useSite()
  const { data: videos, error, loading } = useVideos()
  const video = id ? videos?.find((item) => item.id === id) : undefined

  useDocumentTitle(`${video ? video.title : 'Videos & Live'} | ${institute.name}`)

  if (loading) return <FullPageMessage fill="section" title="Loading..." />
  if (error || !videos) {
    return <FullPageMessage fill="section" title="Something went wrong" description="We could not load the videos. Please try again." />
  }
  if (id && !video) return <NotFoundPage />

  const filter = params.get('filter') === 'live' ? 'live' : params.get('filter') === 'videos' ? 'videos' : 'all'

  return (
    <>
      <PageHeader title="Videos & Live" trail={[]} current="Videos" imageUrl="/images/events/cultural-fest.jpg" />
      <Section>
        {video ? (
          <VideoWatch video={video} others={videos.filter((item) => item.id !== video.id)} />
        ) : (
          // key: the pills restart on the address's filter when it changes (e.g. from the Events page).
          <VideoGrid key={filter} videos={videos} initialFilter={filter} />
        )}
      </Section>
    </>
  )
}
