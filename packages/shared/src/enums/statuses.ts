export const submissionStatuses = [
  'draft',
  'submitted',
  'approved',
  'rejected',
] as const

export type SubmissionStatus = (typeof submissionStatuses)[number]

export const riskLevels = [
  'info',
  'warning',
  'critical',
] as const

export type RiskLevel = (typeof riskLevels)[number]

