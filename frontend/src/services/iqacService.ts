import { iqacContent, iqacMembers } from '@/data/iqac'
import type { IqacDetail } from '@/types/iqac'

// IQAC, NAAC, NIRF, AISHE and AQAR text and certificates, and the IQAC committee members.
// Backend later: GET /api/iqac
export async function getIqac(): Promise<IqacDetail> {
  return { content: iqacContent, members: iqacMembers }
}
