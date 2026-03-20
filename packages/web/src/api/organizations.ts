import type { CreateOrganizationDto, OrganizationDetailsDto, OrganizationListItemDto, SelectOptionDto, UpdateOrganizationDto } from '@edulens/shared'

import { httpClient } from './http'

const createOrganizationApi = (basePath: string) => {
  const list = () => httpClient.get<OrganizationListItemDto[]>(basePath)
  const getById = (id: string) => httpClient.get<OrganizationDetailsDto>(`${basePath}/${id}`)
  const create = (payload: CreateOrganizationDto) => httpClient.post<OrganizationDetailsDto>(basePath, payload)
  const update = (id: string, payload: UpdateOrganizationDto) =>
    httpClient.patch<OrganizationDetailsDto>(`${basePath}/${id}`, payload)
  const listTypes = () => httpClient.get<SelectOptionDto[]>(`${basePath}/types`)

  return {
    list,
    getById,
    create,
    update,
    listTypes,
  }
}

export const organizationApi = createOrganizationApi('/organizations')
export const organizationContextApi = createOrganizationApi('/org/organizations')
