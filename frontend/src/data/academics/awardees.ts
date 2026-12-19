import type { DegreeId } from '@/types/academics'

/**
 * Placeholder student awardees, shown on every department's Student Awardees tab until the backend supplies each
 * department's own (GET /api/departments/:slug/awardees). The service fills in the department's name and, from its
 * programmes, the UG or PG programme each student is in (`level`). The latest awards first.
 * Photos: the site's student portraits (free Unsplash photos, already in use).
 */
export interface SampleAwardee {
  id: string
  name: string
  award: string
  year: number
  /** Whether the student is in the department's UG or PG programme. */
  level: Extract<DegreeId, 'ug' | 'pg'>
  description: string
  photoUrl: string
}

export const sampleAwardees: SampleAwardee[] = [
  {
    id: 'rank-gold-medal',
    name: 'Karthikeyan S.',
    award: 'University Rank I & Gold Medal',
    year: 2025,
    level: 'pg',
    description:
      'Secured the first rank in the university examinations with a CGPA of 9.62, and received the gold medal from the Vice-Chancellor at the university convocation.',
    photoUrl: '/images/alumni/notable/karthik.jpg',
  },
  {
    id: 'best-outgoing-student',
    name: 'Fathima Nasreen A.',
    award: 'Best Outgoing Student',
    year: 2025,
    level: 'ug',
    description:
      'Chosen for her academic record, her leadership of the department association and three years of service as an NSS volunteer.',
    photoUrl: '/images/testimonials/t2.jpg',
  },
  {
    id: 'paper-presentation',
    name: 'Riyaz Ahamed M.',
    award: 'First Prize, Paper Presentation',
    year: 2025,
    level: 'ug',
    description: 'Won the first prize among 120 entries for his paper at the state-level student conference held in Chennai.',
    photoUrl: '/images/testimonials/t3.jpg',
  },
  {
    id: 'university-rank-iv',
    name: 'Divya Bharathi R.',
    award: 'University Rank IV',
    year: 2024,
    level: 'ug',
    description: 'Placed fourth in the university examinations, with distinction in every semester.',
    photoUrl: '/images/testimonials/t5.jpg',
  },
  {
    id: 'quiz-champion',
    name: 'Arun Prakash V.',
    award: 'Winner, Inter-collegiate Quiz',
    year: 2024,
    level: 'ug',
    description: 'Led the college team to the title at the inter-collegiate quiz, ahead of 36 colleges from across the state.',
    photoUrl: '/images/testimonials/t1.jpg',
  },
  {
    id: 'research-fellowship',
    name: 'Mohamed Irfan K.',
    award: 'Summer Research Fellowship',
    year: 2024,
    level: 'pg',
    description: 'Selected for the eight-week summer research fellowship of the state science academies, with a monthly stipend.',
    photoUrl: '/images/testimonials/t4.jpg',
  },
]
