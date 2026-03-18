import type {
  CreateOrganizationTypeDto,
  CreatePositionDto,
  CreateSpecialtyDto,
  OrganizationTypeReferenceDto,
  PositionReferenceDto,
  SpecialtyReferenceDto,
  UpdateOrganizationTypeDto,
  UpdatePositionDto,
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
  }
}

export const referenceApi = createReferenceApi()
