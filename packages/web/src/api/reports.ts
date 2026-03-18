import type { ReportExportRequestDto, SummaryReportDto } from '@edulens/shared'

import { httpClient } from './http'

export const createReportApi = () => {
  const getSummary = (reportingPeriodId?: string) =>
    httpClient.get<SummaryReportDto>(`/reports/summary${reportingPeriodId ? `?reportingPeriodId=${reportingPeriodId}` : ''}`)

  const exportReport = (payload: ReportExportRequestDto) =>
    httpClient.post<{
      fileName: string
      format: string
      contentType: string
      content: string
    }>('/reports/export', payload)

  return {
    getSummary,
    exportReport,
  }
}

export const reportApi = createReportApi()

