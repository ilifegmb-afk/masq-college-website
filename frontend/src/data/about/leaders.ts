import type { Leader } from '@/types/about'

// SAMPLE PORTRAITS ONLY: free Unsplash photos (Unsplash License) of members of the public, to replace with the real
// leaders before launch (public/images/leaders/). The Controller of Examinations has none yet and shows a silhouette.
//   chairman 1742981365880-698cfb84492d, secretary 1758336011136-343678e4fc05, vice-secretary 1659353222020-243d556611d8,
//   additional-principal 1601655781320-205e34c94eb1, vice-principal 1617297873650-aef8f4e00b9b, dean 1596604820148-da737958af16
// Placeholder management and officers with made-up names - the backend will supply the real ones.
export const leaders: Leader[] = [
  { id: 'chairman', photoUrl: '/images/leaders/chairman.webp', name: 'Mr. K. Abdul Rahim', role: 'Chairman', qualification: 'B.Com.', featured: true },
  { id: 'secretary', photoUrl: '/images/leaders/secretary.webp', name: 'Mr. M. Abdul Kader', role: 'Secretary & Correspondent', qualification: 'M.A., B.L.', featured: true },
  { id: 'vice-secretary', photoUrl: '/images/leaders/vice-secretary.webp', name: 'Mr. A. Imran Khan', role: 'Vice-Secretary', qualification: 'MBA', featured: true },
  {
    id: 'principal',
    name: 'Dr. S. Mohamed Rafi',
    role: 'Principal',
    qualification: 'M.Sc., M.Phil., Ph.D.',
    featured: true,
    // Head and shoulders cut from the Principal's Desk photo in the home page's campus highlights.
    photoUrl: '/images/leaders/principal.webp',
    message: [
      'Welcome to MASQ College. For over four decades our college has helped young people from every background discover their abilities and build meaningful careers.',
      'We believe education is more than marks. Along with strong academics, we encourage our students to take part in sports, cultural activities, social service and research, so that they leave us as confident and responsible citizens.',
      'I invite you to explore our departments and facilities, and to visit the campus. We look forward to welcoming you.',
    ],
  },
  { id: 'additional-principal', photoUrl: '/images/leaders/additional-principal.webp', name: 'Dr. T. Meenakshi Sundaram', role: 'Additional Principal', qualification: 'M.Sc., M.Phil., Ph.D.' },
  { id: 'vice-principal', photoUrl: '/images/leaders/vice-principal.webp', name: 'Dr. R. Lakshmi', role: 'Vice-Principal', qualification: 'M.A., M.Phil., Ph.D.' },
  { id: 'dean', photoUrl: '/images/leaders/dean.webp', name: 'Dr. P. Anand Kumar', role: 'Dean of Academics', qualification: 'M.Com., Ph.D.' },
  { id: 'coe', name: 'Dr. N. Sabeena Begum', role: 'Controller of Examinations', qualification: 'M.Sc., Ph.D.' },
]
