import type { ReportExportFileDto, ReportExportRequestDto, SummaryReportDto } from '@edulens/shared'

import { httpClient } from './http'

export const createReportApi = () => {
  const getSummary = (reportingPeriodId?: string) =>
    httpClient.get<SummaryReportDto>(`/reports/summary${reportingPeriodId ? `?reportingPeriodId=${reportingPeriodId}` : ''}`)

  const exportReport = (payload: ReportExportRequestDto) =>
    httpClient.post<ReportExportFileDto>('/reports/export', payload)

  return {
    getSummary,
    exportReport,
  }
}

export const reportApi = createReportApi()
