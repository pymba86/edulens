import type {
  AllPermissionCode,
  OrganizationPermissionCode,
} from '../constants/permissions.js'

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

interface CurrentUserBaseFieldsDto {
  id: string
  email: string
  fullName: string
  allPermissionCodes: AllPermissionCode[]
  organizations: AuthOrganizationDto[]
}

export interface BaseCurrentUserDto extends CurrentUserBaseFieldsDto {
  contextType: 'base'
  activeOrganizationId: null
  activeOrganizationPermissionCodes: OrganizationPermissionCode[]
}

export interface ScopedCurrentUserDto extends CurrentUserBaseFieldsDto {
  contextType: 'organization'
  activeOrganizationId: string
  activeOrganizationPermissionCodes: OrganizationPermissionCode[]
}

export type CurrentUserDto = BaseCurrentUserDto | ScopedCurrentUserDto

export interface AuthResponseDto {
  user: CurrentUserDto
}
