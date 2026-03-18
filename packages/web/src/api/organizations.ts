import type { CreateOrganizationDto, OrganizationDetailsDto, OrganizationListItemDto, SelectOptionDto, UpdateOrganizationDto } from '@edulens/shared'

import { httpClient } from './http'

export const createOrganizationApi = () => {
  const list = () => httpClient.get<OrganizationListItemDto[]>('/organizations')
  const getById = (id: string) => httpClient.get<OrganizationDetailsDto>(`/organizations/${id}`)
  const create = (payload: CreateOrganizationDto) => httpClient.post<OrganizationDetailsDto>('/organizations', payload)
  const update = (id: string, payload: UpdateOrganizationDto) =>
    httpClient.patch<OrganizationDetailsDto>(`/organizations/${id}`, payload)
  const listTypes = () => httpClient.get<SelectOptionDto[]>('/organizations/types')

  return {
    list,
    getById,
    create,
    update,
    listTypes,
  }
}

export const organizationApi = createOrganizationApi()

