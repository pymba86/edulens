import { ref } from 'vue'

import type { ReportExportRequestDto, SummaryReportDto } from '@edulens/shared'

import { organizationReportApi, reportApi } from '@/api/reports'

type ReportScope = 'admin' | 'organization'

export const useReports = (scope: ReportScope) => {
  const api = scope === 'admin' ? reportApi : organizationReportApi
  const summaryReport = ref<SummaryReportDto | null>(null)
  const isLoading = ref(false)

  const loadSummaryReport = async (reportingPeriodId?: string) => {
    isLoading.value = true

    try {
      summaryReport.value = await api.getSummary(reportingPeriodId)
    } finally {
      isLoading.value = false
    }
  }

  const exportSummaryReport = async (payload: ReportExportRequestDto) => api.exportReport(payload)

  return {
    summaryReport,
    isLoading,
    loadSummaryReport,
    exportSummaryReport,
  }
}
