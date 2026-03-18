import type { MonitoringSummaryRowDto } from './monitoring.js'

export interface SummaryReportDto {
  generatedAt: string
  rows: MonitoringSummaryRowDto[]
}

export interface ReportExportRequestDto {
  format: 'xlsx'
  reportingPeriodId?: string
}

export interface ReportExportFileDto {
  fileName: string
  format: 'xlsx'
  contentType: string
  contentBase64: string
}
