import type {
  CreateUserAccountDto,
  SelectOptionDto,
  UpdateUserAccountDto,
  UserAccountDto,
} from '@edulens/shared'

import { httpClient } from './http'

export const createUserApi = () => {
  const list = () => httpClient.get<UserAccountDto[]>('/users')
  const getById = (id: string) => httpClient.get<UserAccountDto>(`/users/${id}`)
  const create = (payload: CreateUserAccountDto) => httpClient.post<UserAccountDto>('/users', payload)
  const update = (id: string, payload: UpdateUserAccountDto) =>
    httpClient.patch<UserAccountDto>(`/users/${id}`, payload)
  const listRoles = () => httpClient.get<SelectOptionDto[]>('/users/roles')

  return {
    list,
    getById,
    create,
    update,
    listRoles,
  }
}

export const userApi = createUserApi()
