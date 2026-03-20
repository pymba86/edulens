import type { ReportExportFileDto, ReportExportRequestDto, SummaryReportDto } from '@edulens/shared'

import { httpClient } from './http'

const createReportApi = (basePath: string) => {
  const getSummary = (reportingPeriodId?: string) =>
    httpClient.get<SummaryReportDto>(`${basePath}/summary${reportingPeriodId ? `?reportingPeriodId=${reportingPeriodId}` : ''}`)

  const exportReport = (payload: ReportExportRequestDto) =>
    httpClient.post<ReportExportFileDto>(`${basePath}/export`, payload)

  return {
    getSummary,
    exportReport,
  }
}

export const reportApi = createReportApi('/reports')
export const organizationReportApi = createReportApi('/org/reports')
