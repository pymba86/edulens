import type { RoleCode } from '../enums/roles.js'

import type { AuthOrganizationDto } from './auth.js'

export interface UserAccountDto {
  id: string
  email: string
  fullName: string
  roleCode: RoleCode
  roleName: string
  isActive: boolean
  organizationId: string | null
  organizations: AuthOrganizationDto[]
  createdAt: string
  updatedAt: string
}

export interface CreateUserAccountDto {
  email: string
  fullName: string
  password: string
  roleCode: RoleCode
  isActive?: boolean
  organizationId?: string | null
  organizationIds?: string[]
}

export interface UpdateUserAccountDto extends Partial<Omit<CreateUserAccountDto, 'password'>> {
  password?: string | null
}
