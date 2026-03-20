import type {
  CreateReportingPeriodDto,
  OrganizationSubmissionDto,
  ReportingPeriodListItemDto,
  ReviewOrganizationSubmissionDto,
  UpdateReportingPeriodDto,
} from '@edulens/shared'

import { httpClient } from './http'

const createReportingPeriodApi = (basePath: string) => {
  const list = () => httpClient.get<ReportingPeriodListItemDto[]>(basePath)
  const create = (payload: CreateReportingPeriodDto) =>
    httpClient.post<ReportingPeriodListItemDto>(basePath, payload)
  const update = (id: string, payload: UpdateReportingPeriodDto) =>
    httpClient.patch<ReportingPeriodListItemDto>(`${basePath}/${id}`, payload)
  const listSubmissions = (reportingPeriodId: string, organizationId?: string) =>
    httpClient.get<OrganizationSubmissionDto[]>(
      `${basePath}/${reportingPeriodId}/submissions${organizationId ? `?organizationId=${organizationId}` : ''}`,
    )
  const submit = (reportingPeriodId: string, organizationId?: string) =>
    httpClient.post<OrganizationSubmissionDto>(`${basePath}/${reportingPeriodId}/submit`, {
      organizationId,
    })
  const review = (reportingPeriodId: string, payload: ReviewOrganizationSubmissionDto) =>
    httpClient.post<OrganizationSubmissionDto>(`${basePath}/${reportingPeriodId}/review`, payload)

  return {
    list,
    create,
    update,
    listSubmissions,
    submit,
    review,
  }
}

export const reportingPeriodApi = createReportingPeriodApi('/reporting-periods')
export const organizationReportingPeriodApi = createReportingPeriodApi('/org/reporting-periods')
