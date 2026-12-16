import type { StaffMember } from '@/types/academics'

/**
 * One sample photo shown for every staff member until the college supplies their own: a free Unsplash photo (Unsplash
 * License) by Ratul Puri (images.unsplash.com/photo-1742981365880-698cfb84492d), cropped to a passport photo's shape
 * (7:9) at 700 x 900 px. SAMPLE PORTRAIT ONLY: a member of the public, not a member of staff.
 */
const SAMPLE_PHOTO = '/images/faculty/faculty.jpg'

export const withSamplePhoto = <T extends StaffMember>(members: T[]): T[] =>
  members.map((member) => ({ ...member, photoUrl: member.photoUrl ?? SAMPLE_PHOTO }))
