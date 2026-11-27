import type { Programme } from '@/types/academics'

// Placeholder programmes - the backend will supply the college's real list.
// degreeId points to src/data/academics/degrees.ts.
export const programmes: Programme[] = [
  // UG
  { id: 'ba', code: 'B.A.', name: 'Bachelor of Arts', degreeId: 'ug', imageUrl: '/images/categories/arts.jpg' },
  { id: 'bsc', code: 'B.Sc.', name: 'Bachelor of Science', degreeId: 'ug', imageUrl: '/images/categories/science.jpg' },
  { id: 'bcom', code: 'B.Com.', name: 'Bachelor of Commerce', degreeId: 'ug', imageUrl: '/images/programs/bcom.jpg' },
  { id: 'bba', code: 'BBA', name: 'Bachelor of Business Administration', degreeId: 'ug', imageUrl: '/images/programs/bba.jpg' },
  { id: 'bca', code: 'BCA', name: 'Bachelor of Computer Applications', degreeId: 'ug', imageUrl: '/images/categories/computing.jpg' },

  // PG
  { id: 'ma', code: 'M.A.', name: 'Master of Arts', degreeId: 'pg', imageUrl: '/images/categories/languages.jpg' },
  { id: 'msc', code: 'M.Sc.', name: 'Master of Science', degreeId: 'pg', imageUrl: '/images/research/chemistry-lab.jpg' },
  { id: 'mcom', code: 'M.Com.', name: 'Master of Commerce', degreeId: 'pg', imageUrl: '/images/categories/commerce.jpg' },
  { id: 'mba', code: 'MBA', name: 'Master of Business Administration', degreeId: 'pg', imageUrl: '/images/categories/management.jpg' },
  { id: 'mca', code: 'MCA', name: 'Master of Computer Applications', degreeId: 'pg', imageUrl: '/images/programs/bsc-cs.jpg' },

  // Ph.D.
  { id: 'phd', code: 'Ph.D.', name: 'Doctor of Philosophy', degreeId: 'phd', imageUrl: '/images/research/researcher-bench.jpg' },
]
