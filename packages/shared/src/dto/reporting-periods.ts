import type { SubmissionStatus } from '../enums/statuses.js'

export interface ReportingPeriodListItemDto {
  id: string
  name: string
  dateFrom: string
  dateTo: string
  status: SubmissionStatus
  createdAt: string
  organizationSubmissionStatus: SubmissionStatus | null
  organizationSubmittedAt: string | null
}

export interface CreateReportingPeriodDto {
  name: string
  dateFrom: string
  dateTo: string
  status?: SubmissionStatus
}

export type UpdateReportingPeriodDto = Partial<CreateReportingPeriodDto>

export interface OrganizationSubmissionDto {
  id: string
  organizationId: string
  organizationName: string
  reportingPeriodId: string
  reportingPeriodName: string
  status: SubmissionStatus
  submittedAt: string | null
  approvedAt: string | null
  approvedByName: string | null
  comment: string | null
}

export interface ReviewOrganizationSubmissionDto {
  organizationId: string
  status: Extract<SubmissionStatus, 'approved' | 'rejected'>
  comment?: string | null
}
