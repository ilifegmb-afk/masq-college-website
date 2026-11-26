import type { Institute } from '@/types/institute'
import { api } from './api'

// Backend: GET /api/institute
// The site cannot show without it, so a failed request is tried once more before giving up.
export async function getInstitute(): Promise<Institute> {
  try {
    const { data } = await api.get<Institute>('/institute')
    return data
  } catch {
    const { data } = await api.get<Institute>('/institute')
    return data
  }
}
