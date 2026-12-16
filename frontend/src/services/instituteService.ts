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

// Backend: GET /api/institute/logo
// The logo file itself, for drawing it into a file (the academic calendar's PDF). It comes through the website's
// backend, because the admin server that holds it lets no other site's scripts read it.
export function getInstituteLogo(): Promise<Blob> {
  return api.file('/institute/logo')
}
