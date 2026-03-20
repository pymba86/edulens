import type { PermissionCode, PermissionGroupCode } from '../constants/permissions.js'

export const roleTypes = ['global', 'organization'] as const

export type RoleType = (typeof roleTypes)[number]

export const roleTypeLabels: Record<RoleType, string> = {
  global: 'Глобальная',
  organization: 'Организационная',
}

export interface PermissionDefinitionDto {
  code: PermissionCode
  group: PermissionGroupCode
  name: string
  description: string
}

export interface RoleSummaryDto {
  id: string
  code: string
  name: string
  description: string | null
  isSystem: boolean
  roleType: RoleType
}

export interface RoleDto extends RoleSummaryDto {
  permissionCodes: PermissionCode[]
  createdAt: string
  updatedAt: string
}

export interface CreateRoleDto {
  code: string
  name: string
  description?: string | null
  roleType: RoleType
}

export interface AssignRolePermissionsDto {
  permissionCodes: PermissionCode[]
}

export interface UpdateRoleDto {
  code?: string
  name?: string
  description?: string | null
}
