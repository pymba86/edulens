import { ref } from 'vue'

import type { DashboardSummaryDto, DynamicsPointDto, MonitoringSummaryRowDto, RiskEventDto } from '@edulens/shared'

import { monitoringApi } from '@/api/monitoring'

export const useMonitoring = () => {
  const dashboard = ref<DashboardSummaryDto | null>(null)
  const summaryRows = ref<MonitoringSummaryRowDto[]>([])
  const risks = ref<RiskEventDto[]>([])
  const dynamics = ref<DynamicsPointDto[]>([])
  const isLoading = ref(false)

  const loadDashboard = async (reportingPeriodId?: string) => {
    isLoading.value = true

    try {
      dashboard.value = await monitoringApi.getDashboard(reportingPeriodId)
    } finally {
      isLoading.value = false
    }
  }

  const loadSummary = async (reportingPeriodId?: string) => {
    isLoading.value = true

    try {
      summaryRows.value = await monitoringApi.getSummary(reportingPeriodId)
    } finally {
      isLoading.value = false
    }
  }

  const loadRisks = async (reportingPeriodId?: string) => {
    risks.value = await monitoringApi.getRisks(reportingPeriodId)
  }

  const loadDynamics = async () => {
    dynamics.value = await monitoringApi.getDynamics()
  }

  return {
    dashboard,
    summaryRows,
    risks,
    dynamics,
    isLoading,
    loadDashboard,
    loadSummary,
    loadRisks,
    loadDynamics,
  }
}
