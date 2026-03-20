import { ref } from 'vue'

import type { DashboardSummaryDto, DynamicsPointDto, MonitoringSummaryRowDto, RiskEventDto } from '@edulens/shared'

import { monitoringApi, organizationMonitoringApi } from '@/api/monitoring'

type MonitoringScope = 'admin' | 'organization'

export const useMonitoring = (scope: MonitoringScope) => {
  const api = scope === 'admin' ? monitoringApi : organizationMonitoringApi
  const dashboard = ref<DashboardSummaryDto | null>(null)
  const summaryRows = ref<MonitoringSummaryRowDto[]>([])
  const risks = ref<RiskEventDto[]>([])
  const dynamics = ref<DynamicsPointDto[]>([])
  const isLoading = ref(false)

  const loadDashboard = async (reportingPeriodId?: string) => {
    isLoading.value = true

    try {
      dashboard.value = await api.getDashboard(reportingPeriodId)
    } finally {
      isLoading.value = false
    }
  }

  const loadSummary = async (reportingPeriodId?: string) => {
    isLoading.value = true

    try {
      summaryRows.value = await api.getSummary(reportingPeriodId)
    } finally {
      isLoading.value = false
    }
  }

  const loadRisks = async (reportingPeriodId?: string) => {
    risks.value = await api.getRisks(reportingPeriodId)
  }

  const loadDynamics = async () => {
    dynamics.value = await api.getDynamics()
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
