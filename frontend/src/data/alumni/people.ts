import type { AlumniChapter, AlumniMember, NotableAlumnus } from '@/types/alumni'

// Placeholder alumni records with made-up names - the backend will supply the real ones.

export const alumniMembers: AlumniMember[] = [
  { id: 'president', name: 'Mr. K. Suresh', role: 'President', batch: 'B.Com., 1995', occupation: 'Chartered Accountant' },
  { id: 'vice-president', name: 'Dr. M. Shanthi', role: 'Vice-President', batch: 'M.Sc. Physics, 1998', occupation: 'Associate Professor' },
  { id: 'secretary', name: 'Mr. A. Rahman Khan', role: 'Secretary', batch: 'BBA, 2007', occupation: 'Entrepreneur' },
  { id: 'joint-secretary', name: 'Ms. P. Deepa', role: 'Joint Secretary', batch: 'BCA, 2010', occupation: 'Software Engineer' },
  { id: 'treasurer', name: 'Mr. S. Ganesh', role: 'Treasurer', batch: 'M.Com., 2003', occupation: 'Bank Manager' },
  { id: 'member-1', name: 'Mr. R. Vijay', role: 'Executive Member', batch: 'B.Sc. Computer Science, 2012', occupation: 'Data Analyst' },
  { id: 'member-2', name: 'Ms. N. Sameera', role: 'Executive Member', batch: 'M.A. Tamil, 2011', occupation: 'School Teacher' },
  { id: 'staff-coordinator', name: 'Dr. M. Abdul Rahman', role: 'Staff Coordinator', batch: 'B.Com., 2004', occupation: 'Assistant Professor of Commerce' },
]

// Sample portraits (free Unsplash photos of members of the public, cropped to 4:5 in public/images/alumni/notable/).
// Replace them with the real alumni's photos before launch. Photographers: Ratul Puri, LinkedIn Sales Solutions,
// DICSON, Abhinav Roy, Hasibullah Sahil, Shashank Thapa.
export const notableAlumni: NotableAlumnus[] = [
  {
    id: 'arun-kumar',
    name: 'Dr. S. Arun Kumar',
    batch: 'B.Sc. Physics, 2005',
    achievement: 'IAS officer',
    photoUrl: '/images/alumni/notable/arun-kumar.jpg',
    quote: 'The physics lab taught me to ask why. Public service taught me to ask for whom. I learnt both habits on this campus.',
  },
  {
    id: 'nivetha',
    name: 'Ms. R. Nivetha',
    batch: 'B.Com., 2001',
    achievement: 'Chief Financial Officer of an IT services company',
    photoUrl: '/images/alumni/notable/nivetha.jpg',
    quote: 'My first balance sheet was a college assignment. My teachers made numbers feel like stories, and that has stayed with me.',
  },
  {
    id: 'yusuf',
    name: 'Mr. A. Mohamed Yusuf',
    batch: 'BBA, 2012',
    achievement: 'Founder of a fintech start-up in Bengaluru',
    photoUrl: '/images/alumni/notable/yusuf.jpg',
    quote: 'I pitched my first business idea at a college fest and lost. What my professors told me that evening built my company.',
  },
  {
    id: 'priya',
    name: 'Dr. K. Priya',
    batch: 'M.Sc. Physics, 1996',
    achievement: 'Senior Scientist at a national research laboratory',
    photoUrl: '/images/alumni/notable/priya.jpg',
    quote: 'Late evenings in the physics department, with teachers who stayed back to help, are where my research career began.',
  },
  {
    id: 'karthik',
    name: 'Mr. J. Karthik',
    batch: 'B.Com., 2013',
    achievement: 'International cricket umpire',
    photoUrl: '/images/alumni/notable/karthik.jpg',
    quote: 'Playing for the college team taught me the rules of cricket. Our coach taught me to respect them. Now I make sure others do.',
  },
  {
    id: 'ayesha',
    name: 'Ms. F. Ayesha',
    batch: 'M.A. Tamil, 1988',
    achievement: 'Award-winning author and translator',
    photoUrl: '/images/alumni/notable/ayesha.jpg',
    quote: 'Our Tamil literature classes opened a whole world of words to me. Every book I write carries something of those lectures.',
  },
]

// Chapter photos: free Unsplash images, cropped to 16:10 in public/images/alumni/chapters/.
// Chennai Central by Appu Gopi, Vidhana Soudha by Shubham Singla, Coimbatore hills by Remi Clinton,
// Dubai by David Rodrigo, Marina Bay by Hu Chen, New York by Luca Bravo.

// Photos for a chapter's page gallery: the college's own alumni and event photos (the same as in the events'
// galleries), turned round so each chapter's page starts with a different one. Replace them with photos from each
// chapter's own meetings.
const meetPhotos = [
  '/images/events/alumni-meet.jpg',
  '/images/gallery/g1.jpg',
  '/images/placement/celebration.jpg',
  '/images/gallery/g2.jpg',
  '/images/events/cultural-fest.jpg',
  '/images/gallery/g3.jpg',
  '/images/gallery/g4.jpg',
  '/images/gallery/g5.jpg',
  '/images/gallery/g6.jpg',
]
const meetGallery = (shift: number) => [...meetPhotos.slice(shift), ...meetPhotos.slice(0, shift)]

/** Who can join any chapter; a chapter abroad adds its own line. */
const joining = ['Former students of every programme and batch', 'Former staff of the college']

export const alumniChapters: AlumniChapter[] = [
  {
    id: 'chennai',
    name: 'Chennai Chapter',
    country: 'India',
    coordinator: 'Mr. V. Ramesh',
    since: '2012',
    email: 'chennai@alumni.masqcollege.example',
    image: { url: '/images/alumni/chapters/chennai.jpg', alt: 'Chennai Central railway station' },
    location: [13.0827, 80.2707],
    members: '850+',
    meets: 'Every quarter, Anna Nagar',
    description:
      'The Chennai Chapter is the oldest and largest of our chapters. It brings together graduates working across the city in banking, IT, government service, teaching and business.\n\nMembers meet every quarter, help each other with jobs and housing when someone moves to the city, and keep close ties with the college through talks and placement support.',
    activities: [
      'Quarterly meet-ups with a talk by a member',
      'Help for fresh graduates moving to Chennai: jobs, housing and contacts',
      'Mock interviews and career talks for final-year students',
      'An annual family day in January',
    ],
    joining: [...joining, 'Anyone living or working in and around Chennai'],
    gallery: meetGallery(0),
  },
  {
    id: 'bengaluru',
    name: 'Bengaluru Chapter',
    country: 'India',
    coordinator: 'Ms. S. Kavya',
    since: '2015',
    email: 'bengaluru@alumni.masqcollege.example',
    image: { url: '/images/alumni/chapters/bengaluru.jpg', alt: 'The Vidhana Soudha in Bengaluru' },
    location: [12.9716, 77.5946],
    members: '600+',
    meets: 'Every two months, Koramangala',
    description:
      'The Bengaluru Chapter connects graduates in the city\'s technology, start-up and finance companies. Many members are software engineers, analysts and founders.\n\nThe chapter is known for its mentoring: members guide current students on internships, coding skills and their first job in the city.',
    activities: [
      'Meet-ups every two months, often hosted at a member\'s office',
      'Internship and job referrals for students and recent graduates',
      'Online coding and career mentoring sessions',
      'A start-up evening where members share their ventures',
    ],
    joining: [...joining, 'Anyone living or working in and around Bengaluru'],
    gallery: meetGallery(2),
  },
  {
    id: 'coimbatore',
    name: 'Coimbatore Chapter',
    country: 'India',
    coordinator: 'Mr. R. Senthil',
    since: '2018',
    email: 'coimbatore@alumni.masqcollege.example',
    image: { url: '/images/alumni/chapters/coimbatore.jpg', alt: 'Misty hills and fields near Coimbatore' },
    location: [11.0168, 76.9558],
    members: '300+',
    meets: 'Twice a year, RS Puram',
    description:
      'The Coimbatore Chapter brings together graduates in the region\'s textile, manufacturing and education sectors, along with many who run family businesses.\n\nThe chapter supports students from the western districts with scholarships and visits to members\' firms.',
    activities: [
      'Two meet-ups a year, with an industry visit',
      'Scholarships for students from the western districts',
      'Talks on running and growing a family business',
    ],
    joining: [...joining, 'Anyone living or working in the Coimbatore region'],
    gallery: meetGallery(4),
  },
  {
    id: 'uae',
    name: 'UAE Chapter (Dubai)',
    country: 'United Arab Emirates',
    coordinator: 'Mr. M. Imran',
    since: '2014',
    email: 'uae@alumni.masqcollege.example',
    image: { url: '/images/alumni/chapters/uae.jpg', alt: 'The Dubai skyline with the Burj Khalifa' },
    location: [25.2048, 55.2708],
    members: '400+',
    meets: 'Every quarter, Dubai',
    description:
      'The UAE Chapter is home to graduates working in Dubai, Abu Dhabi and Sharjah, many in accounting, banking, retail and engineering.\n\nIt welcomes graduates who are new to the Gulf, helps with settling in, and holds family get-togethers at festival times.',
    activities: [
      'Quarterly meet-ups in Dubai, with a family gathering at Eid',
      'Help for members new to the UAE: housing, jobs and paperwork',
      'Online talks for students on careers in the Gulf',
      'Fund-raising for the college\'s scholarship fund',
    ],
    joining: [...joining, 'Anyone living or working in the UAE'],
    gallery: meetGallery(6),
  },
  {
    id: 'singapore',
    name: 'Singapore Chapter',
    country: 'Singapore',
    coordinator: 'Ms. L. Priya',
    since: '2017',
    email: 'singapore@alumni.masqcollege.example',
    image: { url: '/images/alumni/chapters/singapore.jpg', alt: 'Marina Bay in Singapore' },
    location: [1.3521, 103.8198],
    members: '150+',
    meets: 'Twice a year, Singapore',
    description:
      'The Singapore Chapter brings together graduates in finance, shipping, research and IT across Singapore and nearby Malaysia.\n\nIts members guide students on higher studies and jobs in South-East Asia.',
    activities: [
      'Two meet-ups a year, with a Pongal lunch in January',
      'Guidance on higher studies and jobs in South-East Asia',
      'Online mentoring for students',
    ],
    joining: [...joining, 'Anyone living or working in Singapore or Malaysia'],
    gallery: meetGallery(1),
  },
  {
    id: 'usa',
    name: 'USA Chapter',
    country: 'United States',
    coordinator: 'Dr. A. Kumar',
    since: '2019',
    email: 'usa@alumni.masqcollege.example',
    image: { url: '/images/alumni/chapters/usa.jpg', alt: 'The New York skyline at dusk' },
    location: [40.7128, -74.006],
    members: '200+',
    meets: 'Online every month, in person once a year',
    description:
      'The USA Chapter links graduates across the United States, many of them researchers, doctors, engineers and teachers who went abroad for higher studies.\n\nAs members live far apart, the chapter meets online every month and in person once a year.',
    activities: [
      'Monthly online meet-ups and an annual in-person reunion',
      'Guidance on applying for higher studies in the USA',
      'Research talks by members for the college\'s science departments',
    ],
    joining: [...joining, 'Anyone living or working in the United States'],
    gallery: meetGallery(3),
  },
]
