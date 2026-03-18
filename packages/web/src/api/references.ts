import type {
  CreateEducationTypeDto,
  CreateOrganizationTypeDto,
  CreatePositionDto,
  CreateQualificationCategoryDto,
  CreateRiskRuleDto,
  CreateSpecialtyDto,
  EducationTypeReferenceDto,
  OrganizationTypeReferenceDto,
  PositionReferenceDto,
  QualificationCategoryReferenceDto,
  RiskRuleReferenceDto,
  SpecialtyReferenceDto,
  UpdateEducationTypeDto,
  UpdateOrganizationTypeDto,
  UpdatePositionDto,
  UpdateQualificationCategoryDto,
  UpdateRiskRuleDto,
  UpdateSpecialtyDto,
} from '@edulens/shared'

import { httpClient } from './http'

export const createReferenceApi = () => {
  const listOrganizationTypes = () => httpClient.get<OrganizationTypeReferenceDto[]>('/references/organization-types')
  const createOrganizationType = (payload: CreateOrganizationTypeDto) =>
    httpClient.post<OrganizationTypeReferenceDto>('/references/organization-types', payload)
  const updateOrganizationType = (id: string, payload: UpdateOrganizationTypeDto) =>
    httpClient.patch<OrganizationTypeReferenceDto>(`/references/organization-types/${id}`, payload)
  const deleteOrganizationType = (id: string) =>
    httpClient.delete<{ id: string }>(`/references/organization-types/${id}`)

  const listPositions = () => httpClient.get<PositionReferenceDto[]>('/references/positions')
  const createPosition = (payload: CreatePositionDto) =>
    httpClient.post<PositionReferenceDto>('/references/positions', payload)
  const updatePosition = (id: string, payload: UpdatePositionDto) =>
    httpClient.patch<PositionReferenceDto>(`/references/positions/${id}`, payload)
  const deletePosition = (id: string) =>
    httpClient.delete<{ id: string }>(`/references/positions/${id}`)

  const listSpecialties = () => httpClient.get<SpecialtyReferenceDto[]>('/references/specialties')
  const createSpecialty = (payload: CreateSpecialtyDto) =>
    httpClient.post<SpecialtyReferenceDto>('/references/specialties', payload)
  const updateSpecialty = (id: string, payload: UpdateSpecialtyDto) =>
    httpClient.patch<SpecialtyReferenceDto>(`/references/specialties/${id}`, payload)
  const deleteSpecialty = (id: string) =>
    httpClient.delete<{ id: string }>(`/references/specialties/${id}`)

  const listQualificationCategories = () =>
    httpClient.get<QualificationCategoryReferenceDto[]>('/references/qualification-categories')
  const createQualificationCategory = (payload: CreateQualificationCategoryDto) =>
    httpClient.post<QualificationCategoryReferenceDto>('/references/qualification-categories', payload)
  const updateQualificationCategory = (id: string, payload: UpdateQualificationCategoryDto) =>
    httpClient.patch<QualificationCategoryReferenceDto>(`/references/qualification-categories/${id}`, payload)
  const deleteQualificationCategory = (id: string) =>
    httpClient.delete<{ id: string }>(`/references/qualification-categories/${id}`)

  const listEducationTypes = () => httpClient.get<EducationTypeReferenceDto[]>('/references/education-types')
  const createEducationType = (payload: CreateEducationTypeDto) =>
    httpClient.post<EducationTypeReferenceDto>('/references/education-types', payload)
  const updateEducationType = (id: string, payload: UpdateEducationTypeDto) =>
    httpClient.patch<EducationTypeReferenceDto>(`/references/education-types/${id}`, payload)
  const deleteEducationType = (id: string) =>
    httpClient.delete<{ id: string }>(`/references/education-types/${id}`)

  const listRiskRules = () => httpClient.get<RiskRuleReferenceDto[]>('/references/risk-rules')
  const createRiskRule = (payload: CreateRiskRuleDto) =>
    httpClient.post<RiskRuleReferenceDto>('/references/risk-rules', payload)
  const updateRiskRule = (id: string, payload: UpdateRiskRuleDto) =>
    httpClient.patch<RiskRuleReferenceDto>(`/references/risk-rules/${id}`, payload)
  const deleteRiskRule = (id: string) =>
    httpClient.delete<{ id: string }>(`/references/risk-rules/${id}`)

  return {
    listOrganizationTypes,
    createOrganizationType,
    updateOrganizationType,
    deleteOrganizationType,
    listPositions,
    createPosition,
    updatePosition,
    deletePosition,
    listSpecialties,
    createSpecialty,
    updateSpecialty,
    deleteSpecialty,
    listQualificationCategories,
    createQualificationCategory,
    updateQualificationCategory,
    deleteQualificationCategory,
    listEducationTypes,
    createEducationType,
    updateEducationType,
    deleteEducationType,
    listRiskRules,
    createRiskRule,
    updateRiskRule,
    deleteRiskRule,
  }
}

export const referenceApi = createReferenceApi()
