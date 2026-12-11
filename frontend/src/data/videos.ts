import type { Video } from '@/types/video'

/**
 * The videos and live streams the college posts on YouTube: sample data for now (see services/videoService); later
 * GET /api/videos, where the admin adds a video by pasting its YouTube link and the id is read from it.
 *
 * Every `youtubeId` below is the same sample video, so the player works until real ones are added. The posters are
 * the college's own photos; without `thumbnailUrl` the picture YouTube makes for the video is used.
 */
const sample = 'M7lc1UVf-VE'

export const videos: Video[] = [
  {
    id: 'graduation-day-2026-live',
    title: 'Graduation Day 2026: Live from the Main Auditorium',
    youtubeId: sample,
    date: '2026-12-09',
    isLive: true,
    category: 'Ceremony',
    description: 'Degrees are being presented to the graduating students of all programmes, with an address by the chief guest. Parents and alumni can watch the ceremony live.',
    thumbnailUrl: '/images/events/Graduation-Ceremony-2025-36.jpeg',
    eventId: 'graduation-day-2026',
  },
  {
    id: 'annual-cultural-fest-highlights',
    eventId: 'cultural-fest',
    title: 'Annual Cultural Fest: Highlights',
    youtubeId: sample,
    date: '2026-11-20',
    category: 'Cultural',
    duration: '8:42',
    description: 'Dance, music and drama from this year\'s cultural fest, with the best moments from all three days.',
    thumbnailUrl: '/images/events/cultural-fest.jpg',
  },
  {
    id: 'science-expo-walkthrough',
    eventId: 'science-expo',
    title: 'Science Expo: Student Projects Walkthrough',
    youtubeId: sample,
    date: '2026-11-08',
    category: 'Science',
    duration: '14:05',
    description: 'Students from every science department explain their working models and projects to the visiting judges.',
    thumbnailUrl: '/images/events/science-expo.jpg',
  },
  {
    id: 'career-workshop-session',
    title: 'Career Guidance Workshop: Full Session',
    youtubeId: sample,
    date: '2026-10-25',
    category: 'Workshop',
    duration: '1:12:30',
    description: 'A full session on choosing a career after graduation, with advice on interviews, resumes and higher studies.',
    thumbnailUrl: '/images/events/career-workshop.jpg',
  },
  {
    id: 'alumni-meet-2026',
    eventId: 'alumni-meet',
    title: 'Alumni Meet 2026: A Day Back on Campus',
    youtubeId: sample,
    date: '2026-10-12',
    category: 'Alumni',
    duration: '6:18',
    description: 'Graduates from many batches return to the campus to meet their teachers and friends.',
    thumbnailUrl: '/images/events/alumni-meet.jpg',
  },
  {
    id: 'inter-college-cricket-final',
    eventId: 'sports-day-2026',
    title: 'Inter-College Cricket Final: Match Highlights',
    youtubeId: sample,
    date: '2026-09-28',
    category: 'Sports',
    duration: '10:11',
    description: 'The last overs and the trophy presentation from the inter-college cricket final.',
    thumbnailUrl: '/images/gallery/g5.jpg',
  },
  {
    id: 'campus-tour',
    title: 'Campus Tour: Classrooms, Library and Labs',
    youtubeId: sample,
    date: '2026-08-15',
    category: 'Campus',
    duration: '5:30',
    description: 'A short tour of the campus for students and parents who are thinking of joining the college.',
    thumbnailUrl: '/images/gallery/g1.jpg',
  },
  {
    id: 'library-orientation',
    title: 'Library Orientation for New Students',
    youtubeId: sample,
    date: '2026-07-04',
    category: 'Orientation',
    duration: '9:50',
    description: 'How to find books, use the digital library and borrow from the reading room.',
    thumbnailUrl: '/images/gallery/g3.jpg',
  },
  {
    id: 'computer-lab-training',
    title: 'Hands-on Training in the Computer Lab',
    youtubeId: sample,
    date: '2026-06-18',
    category: 'Workshop',
    duration: '18:22',
    description: 'Students of the computer science department work through a practical programming session.',
    thumbnailUrl: '/images/gallery/g4.jpg',
  },
]
