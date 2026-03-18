import type { MonitoringSummaryRowDto } from './monitoring.js'

export interface SummaryReportDto {
  generatedAt: string
  rows: MonitoringSummaryRowDto[]
}

export interface ReportExportRequestDto {
  format: 'xlsx' | 'pdf'
  reportingPeriodId?: string
}

