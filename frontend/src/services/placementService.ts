import { home } from '@/data/home'
import { placementContent, placementDrives, placementHead, placementTeam } from '@/data/placement'
import type { PlacementDetail } from '@/types/placement'

// The Placement text, placement officer, coordinators, upcoming drives and recruiter logos.
// Backend later: GET /api/placement
export async function getPlacement(): Promise<PlacementDetail> {
  return {
    content: placementContent,
    head: placementHead,
    team: placementTeam,
    drives: placementDrives,
    recruiters: home.recruiters.items,
  }
}
