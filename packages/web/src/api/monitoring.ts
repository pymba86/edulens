import type { DashboardSummaryDto, DynamicsPointDto, MonitoringSummaryRowDto, RiskEventDto } from '@edulens/shared'

import { httpClient } from './http'

export const createMonitoringApi = () => {
  const getDashboard = (reportingPeriodId?: string) =>
    httpClient.get<DashboardSummaryDto>(`/monitoring/dashboard${reportingPeriodId ? `?reportingPeriodId=${reportingPeriodId}` : ''}`)

  const getSummary = (reportingPeriodId?: string) =>
    httpClient.get<MonitoringSummaryRowDto[]>(`/monitoring/summary${reportingPeriodId ? `?reportingPeriodId=${reportingPeriodId}` : ''}`)

  const getRisks = (reportingPeriodId?: string) =>
    httpClient.get<RiskEventDto[]>(`/monitoring/risks${reportingPeriodId ? `?reportingPeriodId=${reportingPeriodId}` : ''}`)

  const getDynamics = () => httpClient.get<DynamicsPointDto[]>('/monitoring/dynamics')

  return {
    getDashboard,
    getSummary,
    getRisks,
    getDynamics,
  }
}

export const monitoringApi = createMonitoringApi()

