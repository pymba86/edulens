import type { RiskLevel } from '../enums/statuses.js'

export interface DashboardMetricDto {
  code: string
  label: string
  value: number
  unit: string
}

export interface DashboardSummaryDto {
  metrics: DashboardMetricDto[]
  organizationsCount: number
  employeesCount: number
  risksCount: number
}

export interface MonitoringSummaryRowDto {
  organizationId: string
  organizationName: string
  totalEmployees: number
  pedagogicalEmployees: number
  staffingRate: number
  vacancyRate: number
  youngTeachersRate: number
  seniorTeachersRate: number
  overdueAttestations: number
  overdueTrainings: number
}

export interface RiskEventDto {
  organizationId: string
  organizationName: string
  code: string
  title: string
  level: RiskLevel
  message: string
  metricValue: number
}

export interface DynamicsPointDto {
  periodLabel: string
  staffingRate: number
  vacancyRate: number
  overdueAttestations: number
  overdueTrainings: number
}

