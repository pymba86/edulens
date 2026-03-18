import type {
  CreateReportingPeriodDto,
  OrganizationSubmissionDto,
  ReportingPeriodListItemDto,
  ReviewOrganizationSubmissionDto,
  UpdateReportingPeriodDto,
} from '@edulens/shared'

import { httpClient } from './http'

export const createReportingPeriodApi = () => {
  const list = () => httpClient.get<ReportingPeriodListItemDto[]>('/reporting-periods')
  const create = (payload: CreateReportingPeriodDto) =>
    httpClient.post<ReportingPeriodListItemDto>('/reporting-periods', payload)
  const update = (id: string, payload: UpdateReportingPeriodDto) =>
    httpClient.patch<ReportingPeriodListItemDto>(`/reporting-periods/${id}`, payload)
  const listSubmissions = (reportingPeriodId: string, organizationId?: string) =>
    httpClient.get<OrganizationSubmissionDto[]>(
      `/reporting-periods/${reportingPeriodId}/submissions${organizationId ? `?organizationId=${organizationId}` : ''}`,
    )
  const submit = (reportingPeriodId: string, organizationId?: string) =>
    httpClient.post<OrganizationSubmissionDto>(`/reporting-periods/${reportingPeriodId}/submit`, {
      organizationId,
    })
  const review = (reportingPeriodId: string, payload: ReviewOrganizationSubmissionDto) =>
    httpClient.post<OrganizationSubmissionDto>(`/reporting-periods/${reportingPeriodId}/review`, payload)

  return {
    list,
    create,
    update,
    listSubmissions,
    submit,
    review,
  }
}

export const reportingPeriodApi = createReportingPeriodApi()
