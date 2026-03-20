import type {
  AssignRolePermissionsDto,
  CreateRoleDto,
  PermissionDefinitionDto,
  RoleDto,
  UpdateRoleDto,
} from '@edulens/shared'

import { httpClient } from './http'

export const createRbacApi = () => {
  const listRoles = () => httpClient.get<RoleDto[]>('/roles')
  const getRoleById = (id: string) => httpClient.get<RoleDto>(`/roles/${id}`)
  const createRole = (payload: CreateRoleDto) => httpClient.post<RoleDto>('/roles', payload)
  const updateRole = (id: string, payload: UpdateRoleDto) =>
    httpClient.patch<RoleDto>(`/roles/${id}`, payload)
  const assignRolePermissions = (id: string, payload: AssignRolePermissionsDto) =>
    httpClient.put<RoleDto>(`/roles/${id}/permissions`, payload)
  const deleteRole = (id: string) => httpClient.delete<{ id: string }>(`/roles/${id}`)
  const listPermissions = () => httpClient.get<PermissionDefinitionDto[]>('/roles/permissions')

  return {
    listRoles,
    getRoleById,
    createRole,
    updateRole,
    assignRolePermissions,
    deleteRole,
    listPermissions,
  }
}

export const rbacApi = createRbacApi()
