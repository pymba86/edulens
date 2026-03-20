import type { PermissionCode } from '../constants/permissions.js'

import type { AuthOrganizationDto } from './auth.js'
import type { RoleSummaryDto } from './rbac.js'

export interface UserOrganizationRoleAssignmentDto {
  organization: AuthOrganizationDto
  role: RoleSummaryDto
}

export interface UpsertUserOrganizationRoleAssignmentDto {
  organizationId: string
  roleId: string
}

export interface UserAccountDto {
  id: string
  email: string
  fullName: string
  roles: RoleSummaryDto[]
  globalRoles: RoleSummaryDto[]
  organizationRoleAssignments: UserOrganizationRoleAssignmentDto[]
  permissionCodes: PermissionCode[]
  isActive: boolean
  organizations: AuthOrganizationDto[]
  createdAt: string
  updatedAt: string
}

export interface CreateUserAccountDto {
  email: string
  fullName: string
  password: string
  globalRoleIds: string[]
  organizationIds: string[]
  organizationRoleAssignments: UpsertUserOrganizationRoleAssignmentDto[]
  isActive?: boolean
}

export interface UpdateUserAccountDto extends Partial<Omit<CreateUserAccountDto, 'password'>> {
  password?: string | null
}
