import type { CreateEmployeeDto, EmployeeDetailsDto, EmployeeListItemDto, UpdateEmployeeDto } from '@edulens/shared'

import { httpClient } from './http'

export const createEmployeeApi = () => {
  const list = () => httpClient.get<EmployeeListItemDto[]>('/employees')
  const getById = (id: string) => httpClient.get<EmployeeDetailsDto>(`/employees/${id}`)
  const listByOrganization = (organizationId: string) =>
    httpClient.get<EmployeeListItemDto[]>(`/employees/by-organization/${organizationId}`)
  const create = (payload: CreateEmployeeDto) => httpClient.post<EmployeeDetailsDto>('/employees', payload)
  const update = (id: string, payload: UpdateEmployeeDto) =>
    httpClient.patch<EmployeeDetailsDto>(`/employees/${id}`, payload)

  return {
    list,
    getById,
    listByOrganization,
    create,
    update,
  }
}

export const employeeApi = createEmployeeApi()

