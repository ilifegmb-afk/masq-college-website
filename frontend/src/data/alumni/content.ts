import type { AlumniContent } from '@/types/alumni'

// Placeholder Alumni text - the backend will supply the real one.
// The About photo reuses a college event image (see src/data/home.ts for credits).
export const alumniContent: AlumniContent = {
  hero: {
    eyebrow: 'Alumni Association',
    title: 'Once a student, always family',
    highlight: 'always family',
    description:
      'Thousands of our former students work across India and around the world. The Alumni Association keeps them in touch with the college, with each other and with the students who follow them.',
    // Tiruchirappalli, Tamil Nadu.
    campusLocation: [10.7905, 78.7047],
    members: '12,000+',
    founded: '1995',
  },

  about: {
    paragraphs: [
      'The Alumni Association brings together everyone who has studied at the college. It was started in 1995 and is a registered society today, with members in India and abroad.',
      'Our alumni come back as mentors, guest speakers and recruiters, and many support the scholarships that help today’s students finish their studies.',
    ],
    aims: [
      'Keep former students connected with the college and with each other',
      'Support current students through mentoring, internships and placements',
      'Fund scholarships for students who need help to continue their studies',
    ],
    activities: [
      'Annual alumni meet on Republic Day',
      'Career talks and mock interviews for final-year students',
      'Alumni scholarship fund for first-generation learners',
      'Chapter meet-ups in cities across India and abroad',
    ],
    image: { url: '/images/events/career-workshop.jpg', alt: 'An alumna speaking to students at a career talk' },
  },

  intros: {
    members: 'Elected at the annual general meeting for a term of two years.',
    events: 'Reunions, mentoring days and chapter meet-ups. Every alumnus is welcome.',
    chapters: 'Chapters keep our graduates connected wherever they live and work. Write to a coordinator to join the chapter near you.',
    notable: 'A few of our former students who have made a mark in public service, business, science, sport and the arts.',
  },

  register: {
    description:
      'Studied at the college? Register with the Alumni Association to hear about reunions and chapter meets, and to stay in touch with your batchmates and teachers.',
    benefits: [
      'Invitations to the annual alumni meet and chapter events',
      'Find and reconnect with your batchmates',
      'Mentor students and share job openings',
      'Alumni news and the college newsletter',
    ],
  },
}
