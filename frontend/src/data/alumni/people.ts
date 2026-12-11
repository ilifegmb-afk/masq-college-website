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
  },
]
