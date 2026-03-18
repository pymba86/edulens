import type { RiskLevel } from '../enums/statuses.js'

export interface OrganizationTypeReferenceDto {
  id: string
  code: string
  name: string
}

export interface PositionReferenceDto {
  id: string
  code: string
  name: string
  isPedagogical: boolean
}

export interface SpecialtyReferenceDto {
  id: string
  code: string
  name: string
}

export interface QualificationCategoryReferenceDto {
  id: string
  code: string
  name: string
}

export interface EducationTypeReferenceDto {
  id: string
  code: string
  name: string
}

export type RiskRuleOperator = '<' | '<=' | '>' | '>=' | '=' | '!='

export interface RiskRuleReferenceDto {
  id: string
  code: string
  name: string
  description: string | null
  metricCode: string
  operator: RiskRuleOperator
  threshold: number
  severity: RiskLevel
  isActive: boolean
}

export interface CreateOrganizationTypeDto {
  code: string
  name: string
}

export type UpdateOrganizationTypeDto = Partial<CreateOrganizationTypeDto>

export interface CreatePositionDto {
  code: string
  name: string
  isPedagogical?: boolean
}

export type UpdatePositionDto = Partial<CreatePositionDto>

export interface CreateSpecialtyDto {
  code: string
  name: string
}

export type UpdateSpecialtyDto = Partial<CreateSpecialtyDto>

export interface CreateQualificationCategoryDto {
  code: string
  name: string
}

export type UpdateQualificationCategoryDto = Partial<CreateQualificationCategoryDto>

export interface CreateEducationTypeDto {
  code: string
  name: string
}

export type UpdateEducationTypeDto = Partial<CreateEducationTypeDto>

export interface CreateRiskRuleDto {
  code: string
  name: string
  description?: string | null
  metricCode: string
  operator: RiskRuleOperator
  threshold: number
  severity: RiskLevel
  isActive?: boolean
}

export type UpdateRiskRuleDto = Partial<CreateRiskRuleDto>
