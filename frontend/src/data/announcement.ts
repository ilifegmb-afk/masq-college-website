import type { AnnouncementPopupContent } from '@/types/announcement'
import { applicationUrl } from './admissions'

// Placeholder announcements shown when the website opens - the backend (admin panel) will supply them.
// The photos are already used elsewhere on the site (see src/data/home.ts for credits).
export const announcement: AnnouncementPopupContent = {
  enabled: true,
  items: [
    {
      id: 'admissions-2026-27',
      tag: 'Admissions',
      title: 'Admissions Open for 2026-27',
      message: 'Applications for undergraduate and postgraduate courses are now open. Apply online before 31 December.',
      imageUrl: '/images/hero/admissions.webp',
      action: { label: 'Apply Online', href: applicationUrl },
    },
    {
      id: 'cultural-fest-2027',
      tag: 'Event',
      title: 'Annual Cultural Fest on 15 January',
      message: 'Three days of music, dance, drama and art with inter-college competitions. Registrations close on 20 December.',
      imageUrl: '/images/events/cultural-fest.jpg',
      action: { label: 'View events', href: '/#events' },
    },
    {
      id: 'semester-exams',
      tag: 'Examination',
      title: 'Semester Exam Timetable Published',
      message: 'The semester end examinations begin on 1 December. Download your hall ticket from the student portal.',
      imageUrl: '/images/examination/exam-hall.jpg',
      action: { label: 'View timetable', href: '/examination' },
    },
    {
      id: 'placement-drive',
      tag: 'Placement',
      title: 'Campus Placement Drive on 12 December',
      message: 'Leading IT, banking and manufacturing companies are hiring final-year students. Register with the placement cell.',
      imageUrl: '/images/placement/interview.jpg',
      action: { label: 'Placement details', href: '/placement/drives' },
    },
  ],
  delaySeconds: 1,
  slideSeconds: 6,
}
