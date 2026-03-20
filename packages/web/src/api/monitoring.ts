import type { DashboardSummaryDto, DynamicsPointDto, MonitoringSummaryRowDto, RiskEventDto } from '@edulens/shared'

import { httpClient } from './http'

const createMonitoringApi = (basePath: string) => {
  const getDashboard = (reportingPeriodId?: string) =>
    httpClient.get<DashboardSummaryDto>(`${basePath}/dashboard${reportingPeriodId ? `?reportingPeriodId=${reportingPeriodId}` : ''}`)

  const getSummary = (reportingPeriodId?: string) =>
    httpClient.get<MonitoringSummaryRowDto[]>(`${basePath}/summary${reportingPeriodId ? `?reportingPeriodId=${reportingPeriodId}` : ''}`)

  const getRisks = (reportingPeriodId?: string) =>
    httpClient.get<RiskEventDto[]>(`${basePath}/risks${reportingPeriodId ? `?reportingPeriodId=${reportingPeriodId}` : ''}`)

  const getDynamics = () => httpClient.get<DynamicsPointDto[]>(`${basePath}/dynamics`)

  return {
    getDashboard,
    getSummary,
    getRisks,
    getDynamics,
  }
}

export const monitoringApi = createMonitoringApi('/monitoring')
export const organizationMonitoringApi = createMonitoringApi('/org/monitoring')
