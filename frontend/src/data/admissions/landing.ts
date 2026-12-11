import type { AdmissionLanding } from '@/types/admissions'
import { applicationUrl } from './links'

// Placeholder text for the Admission page (/admission) - the backend will supply the real one.
// Photos are the college's own (hero/gemini-*.webp) and images already used elsewhere on the site (credits there).
// The dates repeat the Admission Timeline on the Admission Guidance page (content.ts); keep the two in step.
export const admissionLanding: AdmissionLanding = {
  session: '2026-27',
  applyUrl: applicationUrl,

  hero: {
    title: 'Your future starts on our campus',
    highlight: 'our campus',
    description:
      'Learn from experienced teachers in modern labs and a well-stocked library, play in our indoor stadium and travel safely by college bus. Admissions are open for undergraduate, postgraduate and research programmes.',
    slides: [
      { url: '/images/hero/gemini-1.webp', alt: 'Students walking past the main college building', caption: 'Main campus' },
      { url: '/images/hero/gemini-2.webp', alt: 'A volleyball match in the college indoor stadium', caption: 'Indoor stadium' },
      { url: '/images/hero/campus.webp', alt: 'College buildings beside a wide green lawn', caption: 'Campus grounds' },
      { url: '/images/hero/gemini-3.webp', alt: 'Graduates throwing their caps in the air on Graduation Day', caption: 'Graduation Day' },
    ],
    deadline: { label: 'Last date for UG applications', value: '31 May' },
  },

  campusPhotos: [
    [
      { url: '/images/hero/gemini-1.webp', alt: 'Students on the college campus' },
      { url: '/images/about/about.jpg', alt: 'Students writing in class' },
      { url: '/images/events/cultural-fest.jpg', alt: 'Students dancing at the cultural fest' },
      { url: '/images/gallery/g2.jpg', alt: 'Students at a college assembly' },
      { url: '/images/gallery/g4.jpg', alt: 'A student coding in the computer lab' },
      { url: '/images/events/science-expo.jpg', alt: 'A teacher explaining a lesson at the blackboard' },
    ],
    [
      { url: '/images/hero/gemini-3.webp', alt: 'Graduates celebrating on Graduation Day' },
      { url: '/images/gallery/g6.jpg', alt: 'Dancers in traditional dress on the college steps' },
      { url: '/images/gallery/g3.jpg', alt: 'A student reading in the library' },
      { url: '/images/placement/celebration.jpg', alt: 'Students celebrating their placement offers' },
      { url: '/images/hero/admissions.webp', alt: 'Friends laughing together between classes' },
      { url: '/images/research/chemistry-lab.jpg', alt: 'A student at work in the chemistry lab' },
    ],
  ],

  facilities: [
    {
      id: 'library',
      icon: 'library',
      title: 'Central Library',
      description: 'Books, journals and e-resources for every department, with a calm reading hall to study in.',
      points: ['Books and journals for every course', 'Digital library with e-journals and e-books', 'Reading hall open on all working days'],
      image: { url: '/images/library/reading.jpg', alt: 'A student reading in the college library' },
      link: { label: 'Visit the library page', href: '/library' },
    },
    {
      id: 'sports',
      icon: 'sports',
      title: 'Sports & Games',
      description: 'An indoor stadium, open grounds and trained coaches, so every student can play, compete and stay fit.',
      points: [
        'Indoor stadium for volleyball, badminton and table tennis',
        'Grounds for cricket, football and athletics',
        'Coaching for inter-college and university meets',
      ],
      image: { url: '/images/hero/gemini-2.webp', alt: 'A volleyball match in the college indoor stadium' },
    },
    {
      id: 'transport',
      icon: 'transport',
      title: 'College Transport',
      description: 'College buses bring students to the campus from the town and nearby villages on every working day.',
      points: ['Routes across the town and nearby villages', 'Morning and evening trips', 'Trained drivers and a transport in-charge'],
      image: { url: '/images/facilities/college-bus.jpg', alt: 'A college bus' },
      link: { label: 'See the bus routes', href: '/student-corner/transport' },
    },
    {
      id: 'hostel',
      icon: 'hostel',
      title: 'Hostels',
      description: 'Separate hostels for men and women, with wardens, round-the-clock security and home-style food.',
      points: ['Separate hostels for men and women', 'Wardens and security day and night', 'Study rooms, common rooms and a mess'],
      image: { url: '/images/student-corner/womens-hostel-lounge.jpg', alt: 'The common room of the women’s hostel' },
      link: { label: 'About the hostels', href: '/student-corner/womens-hostel' },
    },
    {
      id: 'labs',
      icon: 'labs',
      title: 'Labs & Smart Classrooms',
      description: 'Well-equipped computer, science and language labs, where students learn by doing.',
      points: ['Computer labs with high-speed internet', 'Science labs for physics, chemistry and biology', 'A communication lab for spoken English'],
      image: { url: '/images/student-corner/communication-lab.jpg', alt: 'Students at work in the computer lab' },
      link: { label: 'About the communication lab', href: '/student-corner/communication-lab' },
    },
    {
      id: 'cafeteria',
      icon: 'cafeteria',
      title: 'Cafeteria',
      description: 'Fresh, affordable meals and snacks through the college day, in a clean and spacious dining hall.',
      points: ['South Indian meals, snacks and drinks', 'Fair prices for students', 'Clean kitchen, checked every day'],
      image: { url: '/images/student-corner/cafeteria-thali.jpg', alt: 'A thali of rice, chapati, vegetables and salad' },
      link: { label: 'About the cafeteria', href: '/student-corner/cafeteria' },
    },
  ],

  steps: [
    { title: 'Apply online', description: 'Fill in the online form, upload your photo and mark sheets, and pay the application fee.' },
    { title: 'Check the selection list', description: 'Selection lists are published on the college website and the notice board.' },
    { title: 'Attend counselling', description: 'Come to the college on your counselling date with your original certificates.' },
    { title: 'Pay fees and join', description: 'Pay the fees before the last date to confirm your seat. Classes begin in July.' },
  ],

  dates: [
    { label: 'Applications open', value: 'First week of May' },
    { label: 'Last date for UG applications', value: '31 May' },
    { label: 'Last date for PG applications', value: '15 June' },
    { label: 'Counselling', value: 'Second and third weeks of June' },
    { label: 'Classes begin', value: 'First week of July' },
  ],

  intros: {
    campus: 'Classes, clubs, festivals and friendships: a glimpse of everyday life on our campus.',
    facilities: 'Everything you need to learn, play and live well, on one campus.',
    programmes: 'Undergraduate, postgraduate and research programmes in arts, science, commerce and management.',
    steps: 'Applying takes only a few minutes. Here is what happens after that.',
  },

  closing: {
    title: 'Your seat is waiting',
    description: 'Apply online in a few minutes. Our admission help desk will guide you and your family through every step.',
  },
}
