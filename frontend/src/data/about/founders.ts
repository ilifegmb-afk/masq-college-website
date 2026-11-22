import type { Founder, FoundingFact, Milestone } from '@/types/about'

// Placeholder founders and history with made-up names and dates - the backend will supply the real ones.
// SAMPLE PORTRAITS ONLY: these are free Unsplash photos (Unsplash License) of members of the public, not the
// founders. Replace them with the founders' real portraits before the site goes live. Stored in
// public/images/founders/, cropped to 4:5 (800 x 1000 WebP):
//   chairman.webp   - Abhishek Rai             (images.unsplash.com/photo-1649433658557-54cf58577c68)
//   co-founder.webp - Jatin Punia              (images.unsplash.com/photo-1772544797306-42ffcda5c63b)
//   secretary.webp  - Kamal Dharma Teja Dasari (images.unsplash.com/photo-1778692258270-bc0e80e975c0)
// A founder without `photoUrl` shows their initials instead.
export const founders: Founder[] = [
  {
    id: 'chairman',
    name: 'Haji M. Abdul Samad',
    role: 'Founder & First Chairman',
    years: '1931 - 2009',
    photoUrl: '/images/founders/chairman.webp',
    quote: 'A school is the one gift that no one can ever take back from a child.',
    biography: [
      'Haji Abdul Samad was a merchant who never forgot that he had left school at fourteen. In 1981 he gave the first four acres of land, and the savings of a lifetime, to start a college in his home town.',
      'He served as Chairman for twenty-two years. He visited the classrooms every week, knew most of the students by name, and made sure that no student was turned away because the family could not pay the fees.',
    ],
    contributions: [
      'Donated the original campus land and funded the first buildings',
      'Started the fee concession fund for first-generation learners',
      'Led the college to its autonomous status',
    ],
  },
  {
    id: 'co-founder',
    name: 'Dr. S. Fathima Begum',
    role: 'Co-Founder & First Principal',
    years: '1938 - 2016',
    photoUrl: '/images/founders/co-founder.webp',
    quote: 'Give a young woman an education and she will lift a whole family with her.',
    biography: [
      'Dr. Fathima Begum was the college\'s first Principal and the person who turned a plan into a working institution. She wrote the first syllabus, chose the first teachers and opened the doors to 240 students in July 1982.',
      'She was especially determined that girls from the surrounding villages should study. Under her leadership the college became one of the first in the district where women made up the majority of students.',
    ],
    contributions: [
      'Built the first faculty and the original curriculum',
      'Opened the women\'s hostel and the college bus service',
      'Began the research culture that led to the Ph.D. programmes',
    ],
  },
  {
    id: 'secretary',
    name: 'Mr. A. Karim Basha',
    role: 'Co-Founder & First Secretary',
    years: '1940 - 2012',
    photoUrl: '/images/founders/secretary.webp',
    quote: 'A good institution is built slowly, honestly and together.',
    biography: [
      'A lawyer by profession, Mr. Karim Basha handled the legal and administrative work of founding the college: the trust, the affiliation and the first government approvals, all without payment.',
      'As Secretary he kept the college\'s accounts simple and open, a habit the management still follows.',
    ],
    contributions: [
      'Set up the college trust and secured the university affiliation',
      'Introduced open, audited accounts that are still followed today',
      'Began the alumni association',
    ],
  },
]

export const foundingFacts: FoundingFact[] = [
  { id: 'founders', value: 3, label: 'Founders' },
  { id: 'land', value: 4, label: 'Acres of land given' },
  { id: 'courses', value: 5, label: 'Courses in 1982' },
  { id: 'students', value: 240, label: 'Students in the first batch' },
]

export const milestones: Milestone[] = [
  { id: 'land', year: '1981', title: 'The land is given', description: 'The founders gather the first four acres and form the college trust.' },
  { id: 'opening', year: '1982', title: 'The first classes begin', description: '240 students join five undergraduate courses.' },
  { id: 'women', year: '1991', title: 'Women\'s hostel opens', description: 'Students from distant villages can now stay and study on campus.' },
  { id: 'pg', year: '2001', title: 'Postgraduate courses begin', description: 'The first M.Sc. and M.Com. batches enrol.' },
  { id: 'research', year: '2010', title: 'Research centre recognised', description: 'The first Ph.D. scholars are admitted.' },
  { id: 'autonomous', year: '2018', title: 'Autonomous status granted', description: 'The college sets its own syllabus and examinations.' },
]
