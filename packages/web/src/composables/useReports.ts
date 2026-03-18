import { ref } from 'vue'

import type { ReportExportRequestDto, SummaryReportDto } from '@edulens/shared'

import { reportApi } from '@/api/reports'

export const useReports = () => {
  const summaryReport = ref<SummaryReportDto | null>(null)
  const isLoading = ref(false)

  const loadSummaryReport = async () => {
    isLoading.value = true

    try {
      summaryReport.value = await reportApi.getSummary()
    } finally {
      isLoading.value = false
    }
  }

  const exportSummaryReport = async (payload: ReportExportRequestDto) => reportApi.exportReport(payload)

  return {
    summaryReport,
    isLoading,
    loadSummaryReport,
    exportSummaryReport,
  }
}

