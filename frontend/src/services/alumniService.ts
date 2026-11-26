import { alumniChapters, alumniContent, alumniMembers, notableAlumni, wellWishers } from '@/data/alumni'
import type { AlumniDetail } from '@/types/alumni'

// The Alumni text, office bearers, notable alumni, chapters and well wishers.
// Backend later: GET /api/alumni
export async function getAlumni(): Promise<AlumniDetail> {
  return { content: alumniContent, members: alumniMembers, notable: notableAlumni, chapters: alumniChapters, wellWishers }
}
