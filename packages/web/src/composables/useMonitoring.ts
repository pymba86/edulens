import { ref } from 'vue'

import type { DashboardSummaryDto, DynamicsPointDto, MonitoringSummaryRowDto, RiskEventDto } from '@edulens/shared'

import { monitoringApi } from '@/api/monitoring'

export const useMonitoring = () => {
  const dashboard = ref<DashboardSummaryDto | null>(null)
  const summaryRows = ref<MonitoringSummaryRowDto[]>([])
  const risks = ref<RiskEventDto[]>([])
  const dynamics = ref<DynamicsPointDto[]>([])
  const isLoading = ref(false)

  const loadDashboard = async () => {
    isLoading.value = true

    try {
      dashboard.value = await monitoringApi.getDashboard()
    } finally {
      isLoading.value = false
    }
  }

  const loadSummary = async () => {
    isLoading.value = true

    try {
      summaryRows.value = await monitoringApi.getSummary()
    } finally {
      isLoading.value = false
    }
  }

  const loadRisks = async () => {
    risks.value = await monitoringApi.getRisks()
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

