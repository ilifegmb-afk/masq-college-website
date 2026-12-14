import { FiCalendar, FiClock, FiMail, FiMapPin, FiUserPlus, FiUsers } from 'react-icons/fi'
import { useParams } from 'react-router'
import { DetailBanner, DetailFeed, DetailGallery, DetailPage, DetailSections } from '@/components/detail'
import type { DetailFact, DetailFeedItem } from '@/components/detail'
import { StandaloneLayout } from '@/components/layout'
import { ArrowLink, Avatar, ButtonLink, FullPageMessage } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { useAlumni, useDocumentTitle } from '@/hooks'
import type { AlumniChapter } from '@/types/alumni'
import { chapterHref } from './chapterHref'

/**
 * /alumni/chapters/:id - one alumni chapter, in the same frame as an event's page (see DetailPage): an "All Chapters"
 * back button and the chapter's banner, then about the chapter, its activities and who can join and, beside them on
 * desktop, the other chapters; then photos from its meetings in a gallery that runs sideways as the page scrolls.
 * Like the Alumni page, it has the Alumni Association's own header in place of the college header.
 */
export function ChapterPage() {
  const { id = '' } = useParams()
  const { institute } = useSite()
  const { data: alumni, error } = useAlumni()
  const chapter = alumni?.chapters.find((item) => item.id === id)

  useDocumentTitle(chapter ? `${chapter.name} | Alumni | ${institute.name}` : undefined)

  if (error) {
    return <FullPageMessage title="Something went wrong" description="We could not load this chapter. Please try again." />
  }
  if (!alumni) return null

  return (
    <StandaloneLayout
      title="Alumni Association"
      action={
        <ButtonLink href="/alumni#register" size="sm">
          <FiUserPlus aria-hidden />
          Register
        </ButtonLink>
      }
    >
      {chapter ? (
        <ChapterDetail chapter={chapter} chapters={alumni.chapters} />
      ) : (
        <FullPageMessage fill="section" title="Chapter not found" description="There is no alumni chapter at this address.">
          <ButtonLink href="/alumni#chapters">All chapters</ButtonLink>
        </FullPageMessage>
      )}
    </StandaloneLayout>
  )
}

function ChapterDetail({ chapter, chapters }: { chapter: AlumniChapter; chapters: AlumniChapter[] }) {
  const paragraphs = chapter.description?.split(/\n+/).filter((line) => line.trim()) ?? []
  const photos = (chapter.gallery ?? []).map((url, index) => ({ url, alt: `${chapter.name}: photo ${index + 1}` }))

  const others: DetailFeedItem[] = chapters
    .filter((item) => item.id !== chapter.id)
    .map((item) => ({
      id: item.id,
      href: chapterHref(item.id),
      imageUrl: item.image.url,
      title: item.name,
      badge: `Since ${item.since}`,
      detail: { icon: FiMapPin, text: item.country },
      kicker: item.members ? `${item.members} members` : `Since ${item.since}`,
      place: item.country,
    }))

  return (
    <DetailPage
      back={{ href: '/alumni#chapters', label: 'All Chapters' }}
      banner={<ChapterBanner chapter={chapter} />}
      aside={
        <DetailFeed
          title="Other Chapters"
          items={others}
          emptyText="No other chapters yet."
          all={{ href: '/alumni#chapters', label: 'All chapters' }}
        />
      }
      gallery={photos.length > 0 && <DetailGallery photos={photos} eyebrow="Moments from the chapter" title="Chapter Gallery" />}
    >
      <DetailSections
        sections={[
          {
            title: 'About the Chapter',
            paragraphs:
              paragraphs.length > 0
                ? paragraphs
                : [`The ${chapter.name} brings together former students of the college. More details will be added soon.`],
          },
          { title: 'Activities', points: chapter.activities },
          { title: 'Who Can Join', points: chapter.joining },
        ]}
      />
      <ArrowLink href="/alumni#register">Register and join this chapter</ArrowLink>
    </DetailPage>
  )
}

/**
 * The chapter's banner (see DetailBanner): a photo of its city, the country, the name, the members, meetings and the
 * year it started as chips, the coordinator with a button to email the chapter, and a photo from its meetings.
 */
function ChapterBanner({ chapter }: { chapter: AlumniChapter }) {
  const facts: DetailFact[] = [
    ...(chapter.members ? [{ icon: FiUsers, text: `${chapter.members} members` }] : []),
    ...(chapter.meets ? [{ icon: FiClock, text: chapter.meets }] : []),
    { icon: FiCalendar, text: `Since ${chapter.since}` },
  ]

  return (
    <DetailBanner
      backdrop={chapter.image.url}
      kicker={`Alumni Chapter · ${chapter.country}`}
      title={chapter.name}
      facts={facts}
      picture={chapter.gallery?.[0]}
      footer={
        <>
          <div className="flex items-center gap-3.5">
            <span className="rounded-full ring-2 ring-white/90">
              <Avatar name={chapter.coordinator} size="sm" />
            </span>
            <div>
              <p className="font-semibold text-white">{chapter.coordinator}</p>
              <p className="text-sm text-white/80">Chapter Coordinator</p>
            </div>
          </div>
          {chapter.email && (
            <ButtonLink href={`mailto:${chapter.email}`} size="sm">
              <FiMail aria-hidden />
              Email the Chapter
            </ButtonLink>
          )}
        </>
      }
    />
  )
}
