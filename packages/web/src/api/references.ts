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

export const createReferenceApi = (basePath: string) => {
  const listOrganizationTypes = () => httpClient.get<OrganizationTypeReferenceDto[]>(`${basePath}/organization-types`)
  const createOrganizationType = (payload: CreateOrganizationTypeDto) =>
    httpClient.post<OrganizationTypeReferenceDto>(`${basePath}/organization-types`, payload)
  const updateOrganizationType = (id: string, payload: UpdateOrganizationTypeDto) =>
    httpClient.patch<OrganizationTypeReferenceDto>(`${basePath}/organization-types/${id}`, payload)
  const deleteOrganizationType = (id: string) =>
    httpClient.delete<{ id: string }>(`${basePath}/organization-types/${id}`)

  const listPositions = () => httpClient.get<PositionReferenceDto[]>(`${basePath}/positions`)
  const createPosition = (payload: CreatePositionDto) =>
    httpClient.post<PositionReferenceDto>(`${basePath}/positions`, payload)
  const updatePosition = (id: string, payload: UpdatePositionDto) =>
    httpClient.patch<PositionReferenceDto>(`${basePath}/positions/${id}`, payload)
  const deletePosition = (id: string) =>
    httpClient.delete<{ id: string }>(`${basePath}/positions/${id}`)

  const listSpecialties = () => httpClient.get<SpecialtyReferenceDto[]>(`${basePath}/specialties`)
  const createSpecialty = (payload: CreateSpecialtyDto) =>
    httpClient.post<SpecialtyReferenceDto>(`${basePath}/specialties`, payload)
  const updateSpecialty = (id: string, payload: UpdateSpecialtyDto) =>
    httpClient.patch<SpecialtyReferenceDto>(`${basePath}/specialties/${id}`, payload)
  const deleteSpecialty = (id: string) =>
    httpClient.delete<{ id: string }>(`${basePath}/specialties/${id}`)

  const listQualificationCategories = () =>
    httpClient.get<QualificationCategoryReferenceDto[]>(`${basePath}/qualification-categories`)
  const createQualificationCategory = (payload: CreateQualificationCategoryDto) =>
    httpClient.post<QualificationCategoryReferenceDto>(`${basePath}/qualification-categories`, payload)
  const updateQualificationCategory = (id: string, payload: UpdateQualificationCategoryDto) =>
    httpClient.patch<QualificationCategoryReferenceDto>(`${basePath}/qualification-categories/${id}`, payload)
  const deleteQualificationCategory = (id: string) =>
    httpClient.delete<{ id: string }>(`${basePath}/qualification-categories/${id}`)

  const listEducationTypes = () => httpClient.get<EducationTypeReferenceDto[]>(`${basePath}/education-types`)
  const createEducationType = (payload: CreateEducationTypeDto) =>
    httpClient.post<EducationTypeReferenceDto>(`${basePath}/education-types`, payload)
  const updateEducationType = (id: string, payload: UpdateEducationTypeDto) =>
    httpClient.patch<EducationTypeReferenceDto>(`${basePath}/education-types/${id}`, payload)
  const deleteEducationType = (id: string) =>
    httpClient.delete<{ id: string }>(`${basePath}/education-types/${id}`)

  const listRiskRules = () => httpClient.get<RiskRuleReferenceDto[]>(`${basePath}/risk-rules`)
  const createRiskRule = (payload: CreateRiskRuleDto) =>
    httpClient.post<RiskRuleReferenceDto>(`${basePath}/risk-rules`, payload)
  const updateRiskRule = (id: string, payload: UpdateRiskRuleDto) =>
    httpClient.patch<RiskRuleReferenceDto>(`${basePath}/risk-rules/${id}`, payload)
  const deleteRiskRule = (id: string) =>
    httpClient.delete<{ id: string }>(`${basePath}/risk-rules/${id}`)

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

export const globalReferenceApi = createReferenceApi('/references')
export const organizationReferenceApi = createReferenceApi('/org/references')
export const referenceApi = globalReferenceApi
