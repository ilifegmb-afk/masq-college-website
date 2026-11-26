import { examinationContent, examResults, examSchedules } from '@/data/examination'
import type { ExaminationDetail } from '@/types/examination'

// The examination text and documents, upcoming exam periods and published results.
// Backend later: GET /api/examination
export async function getExamination(): Promise<ExaminationDetail> {
  return { content: examinationContent, schedules: examSchedules, results: examResults }
}
