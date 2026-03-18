import type { RoleCode } from '../enums/roles.js'

export interface LoginRequestDto {
  email: string
  password: string
}

export interface SwitchOrganizationRequestDto {
  organizationId: string
}

export interface AuthOrganizationDto {
  id: string
  name: string
  shortName: string | null
  isActive: boolean
}

export interface CurrentUserDto {
  id: string
  email: string
  fullName: string
  roleCode: RoleCode
  organizationId: string | null
  organizations: AuthOrganizationDto[]
}

export interface AuthResponseDto {
  token: string
  user: CurrentUserDto
}
