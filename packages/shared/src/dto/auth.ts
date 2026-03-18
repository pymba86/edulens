import type { RoleCode } from '../enums/roles.js'

export interface LoginRequestDto {
  email: string
  password: string
}

export interface CurrentUserDto {
  id: string
  email: string
  fullName: string
  roleCode: RoleCode
  organizationId: string | null
}

export interface AuthResponseDto {
  token: string
  user: CurrentUserDto
}

