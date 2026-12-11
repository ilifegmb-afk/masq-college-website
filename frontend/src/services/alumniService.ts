import { alumniChapters, alumniContent, alumniMembers, notableAlumni } from '@/data/alumni'
import type { AlumniDetail, AlumniRegistration } from '@/types/alumni'

// The Alumni text, office bearers, notable alumni and chapters.
// Backend later: GET /api/alumni
export async function getAlumni(): Promise<AlumniDetail> {
  return { content: alumniContent, members: alumniMembers, notable: notableAlumni, chapters: alumniChapters }
}

// Sends the alumni registration form.
// NOT CONNECTED YET: there is no backend endpoint, so the registration is not saved anywhere. It waits a moment and
// reports success, so the form can be tried out. Backend later: POST /api/alumni/registrations, e.g.
//   await api.post('/alumni/registrations', registration)
export async function registerAlumnus(registration: AlumniRegistration): Promise<void> {
  void registration
  await new Promise((resolve) => setTimeout(resolve, 900))
}
