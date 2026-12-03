import type { StaffMember } from '@/types/academics'

/** One sample photo shown for every staff member until the college supplies their own. */
const SAMPLE_PHOTO = '/images/faculty/faculty.jpg'

export const withSamplePhoto = <T extends StaffMember>(members: T[]): T[] =>
  members.map((member) => ({ ...member, photoUrl: member.photoUrl ?? SAMPLE_PHOTO }))
