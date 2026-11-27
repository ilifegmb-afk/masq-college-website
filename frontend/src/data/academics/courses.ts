import type { Course } from '@/types/academics'

// Placeholder courses - the backend will supply the real ones.
// A course is one programme (programmes.ts) taught by one department (departments.ts).
export const courses: Course[] = [
  // Commerce (Aided)
  {
    id: 'bcom-general',
    name: 'B.Com. (General)',
    programmeId: 'bcom',
    departmentId: 'dept-commerce',
    durationYears: 3,
    intake: 120,
    eligibility: 'Pass in Higher Secondary (10+2) in any stream, with Commerce or Accountancy preferred.',
  },
  {
    id: 'mcom',
    name: 'M.Com.',
    programmeId: 'mcom',
    departmentId: 'dept-commerce',
    durationYears: 2,
    intake: 40,
    eligibility: 'B.Com., BBA or an equivalent degree with at least 50% marks.',
  },
  {
    id: 'phd-commerce',
    name: 'Ph.D. in Commerce',
    programmeId: 'phd',
    departmentId: 'dept-commerce',
    durationYears: 3,
    intake: 8,
    eligibility: 'M.Com. with at least 55% marks and a pass in the university entrance test or UGC NET.',
  },

  // Commerce (Computer Applications) (Self-Finance)
  {
    id: 'bcom-ca',
    name: 'B.Com. (Computer Applications)',
    programmeId: 'bcom',
    departmentId: 'dept-commerce-ca',
    durationYears: 3,
    intake: 60,
    eligibility: 'Pass in Higher Secondary (10+2) with Commerce, Accountancy or Computer Science.',
  },
  {
    id: 'bcom-pa',
    name: 'B.Com. (Professional Accounting)',
    programmeId: 'bcom',
    departmentId: 'dept-commerce-ca',
    durationYears: 3,
    intake: 60,
    eligibility: 'Pass in Higher Secondary (10+2) with Commerce or Accountancy.',
  },

  // Computer Science (Self-Finance)
  {
    id: 'bsc-cs',
    name: 'B.Sc. Computer Science',
    programmeId: 'bsc',
    departmentId: 'dept-computer-science',
    durationYears: 3,
    intake: 60,
    eligibility: 'Pass in Higher Secondary (10+2) with Mathematics.',
  },
  {
    id: 'msc-cs',
    name: 'M.Sc. Computer Science',
    programmeId: 'msc',
    departmentId: 'dept-computer-science',
    durationYears: 2,
    intake: 30,
    eligibility: 'B.Sc. Computer Science, BCA or an equivalent degree with at least 50% marks.',
  },

  // Computer Applications (Self-Finance)
  {
    id: 'bca',
    name: 'BCA',
    programmeId: 'bca',
    departmentId: 'dept-computer-applications',
    durationYears: 3,
    intake: 60,
    eligibility: 'Pass in Higher Secondary (10+2) in any stream, with Mathematics or Computer Science preferred.',
  },
  {
    id: 'mca',
    name: 'MCA',
    programmeId: 'mca',
    departmentId: 'dept-computer-applications',
    durationYears: 2,
    intake: 30,
    eligibility: 'Any degree with Mathematics at 10+2 or degree level, with at least 50% marks.',
  },

  // Business Administration (Self-Finance)
  {
    id: 'bba',
    name: 'BBA',
    programmeId: 'bba',
    departmentId: 'dept-business-administration',
    durationYears: 3,
    intake: 60,
    eligibility: 'Pass in Higher Secondary (10+2) in any stream.',
  },
  {
    id: 'mba',
    name: 'MBA',
    programmeId: 'mba',
    departmentId: 'dept-business-administration',
    durationYears: 2,
    intake: 60,
    eligibility: 'Any degree with at least 50% marks and a valid TANCET, CAT or MAT score.',
  },


  // English (Aided)
  {
    id: 'ba-english',
    name: 'B.A. English',
    programmeId: 'ba',
    departmentId: 'dept-english',
    durationYears: 3,
    intake: 60,
    eligibility: 'Pass in Higher Secondary (10+2) in any group.',
  },
  {
    id: 'ma-english',
    name: 'M.A. English',
    programmeId: 'ma',
    departmentId: 'dept-english',
    durationYears: 2,
    intake: 30,
    eligibility: 'B.A. English or any degree with English as Part II.',
  },
  // Tamil (Aided)
  {
    id: 'ba-tamil',
    name: 'B.A. Tamil',
    programmeId: 'ba',
    departmentId: 'dept-tamil',
    durationYears: 3,
    intake: 50,
    eligibility: 'Pass in Higher Secondary (10+2) with Tamil as a language.',
  },
  {
    id: 'ma-tamil',
    name: 'M.A. Tamil',
    programmeId: 'ma',
    departmentId: 'dept-tamil',
    durationYears: 2,
    intake: 25,
    eligibility: 'B.A. Tamil or any degree with Tamil as Part I language.',
  },
  // Arabic (Aided)
  {
    id: 'ba-arabic',
    name: 'B.A. Arabic',
    programmeId: 'ba',
    departmentId: 'dept-arabic',
    durationYears: 3,
    intake: 30,
    eligibility: 'Pass in Higher Secondary (10+2) in any group.',
  },
  // Mathematics (Aided)
  {
    id: 'bsc-mathematics',
    name: 'B.Sc. Mathematics',
    programmeId: 'bsc',
    departmentId: 'dept-mathematics',
    durationYears: 3,
    intake: 60,
    eligibility: 'Pass in Higher Secondary (10+2) with Mathematics.',
  },
  {
    id: 'msc-mathematics',
    name: 'M.Sc. Mathematics',
    programmeId: 'msc',
    departmentId: 'dept-mathematics',
    durationYears: 2,
    intake: 30,
    eligibility: 'B.Sc. Mathematics.',
  },
  {
    id: 'phd-mathematics',
    name: 'Ph.D. Mathematics',
    programmeId: 'phd',
    departmentId: 'dept-mathematics',
    durationYears: 3,
    intake: 8,
    eligibility: 'M.Sc. Mathematics with at least 55% marks.',
  },
  // Physics (Aided)
  {
    id: 'bsc-physics',
    name: 'B.Sc. Physics',
    programmeId: 'bsc',
    departmentId: 'dept-physics',
    durationYears: 3,
    intake: 48,
    eligibility: 'Pass in Higher Secondary (10+2) with Physics and Mathematics.',
  },
  {
    id: 'msc-physics',
    name: 'M.Sc. Physics',
    programmeId: 'msc',
    departmentId: 'dept-physics',
    durationYears: 2,
    intake: 24,
    eligibility: 'B.Sc. Physics.',
  },
  // Apparel & Fashion Technology (Self-Finance)
  {
    id: 'bsc-aft',
    name: 'B.Sc. Apparel & Fashion Technology',
    programmeId: 'bsc',
    departmentId: 'dept-apparel-fashion-technology',
    durationYears: 3,
    intake: 40,
    eligibility: 'Pass in Higher Secondary (10+2) in any group.',
  },
  // Nutrition & Dietetics (Self-Finance)
  {
    id: 'bsc-nutrition',
    name: 'B.Sc. Nutrition & Dietetics',
    programmeId: 'bsc',
    departmentId: 'dept-nutrition-dietetics',
    durationYears: 3,
    intake: 50,
    eligibility: 'Pass in Higher Secondary (10+2) with Biology, Chemistry or Home Science.',
  },
  {
    id: 'msc-nutrition',
    name: 'M.Sc. Nutrition & Dietetics',
    programmeId: 'msc',
    departmentId: 'dept-nutrition-dietetics',
    durationYears: 2,
    intake: 25,
    eligibility: 'B.Sc. Nutrition & Dietetics, Home Science or Food Science.',
  },
  // Psychology (Self-Finance)
  {
    id: 'bsc-psychology',
    name: 'B.Sc. Psychology',
    programmeId: 'bsc',
    departmentId: 'dept-psychology',
    durationYears: 3,
    intake: 50,
    eligibility: 'Pass in Higher Secondary (10+2) in any group.',
  },
]
