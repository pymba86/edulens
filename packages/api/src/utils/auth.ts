import type { Context } from 'hono'

import type {
  AllPermissionCode,
  CurrentUserDto,
  OrganizationPermissionCode,
} from '@edulens/shared'
import {
  resolveAllPermissionCodes,
  resolveOrganizationPermissionCodes,
} from '@edulens/shared'

import { jsonError } from './response.js'

export const getCurrentUser = (c: Context) => c.get('currentUser') as CurrentUserDto | null

const getEffectiveAllPermissionCodes = (user: CurrentUserDto | null) =>
  user ? resolveAllPermissionCodes(user.allPermissionCodes) : []

const getEffectiveOrganizationPermissionCodes = (user: CurrentUserDto | null) =>
  user ? resolveOrganizationPermissionCodes(user.activeOrganizationPermissionCodes) : []

export const hasAllPermission = (user: CurrentUserDto | null, permissionCode: AllPermissionCode) =>
  getEffectiveAllPermissionCodes(user).includes(permissionCode)

export const hasAnyAllPermission = (
  user: CurrentUserDto | null,
  permissionCodes: readonly AllPermissionCode[],
) =>
  permissionCodes.some((permissionCode) => hasAllPermission(user, permissionCode))

export const hasCurrentOrganizationPermission = (
  user: CurrentUserDto | null,
  organizationId: string,
  permissionCode: OrganizationPermissionCode,
) =>
  Boolean(
    user
    && user.activeOrganizationId === organizationId
    && getEffectiveOrganizationPermissionCodes(user).includes(permissionCode),
  )

export const hasAnyCurrentOrganizationPermission = (
  user: CurrentUserDto | null,
  permissionCodes: readonly OrganizationPermissionCode[],
) =>
  Boolean(permissionCodes.some((permissionCode) =>
    getEffectiveOrganizationPermissionCodes(user).includes(permissionCode)))

export const getAccessibleOrganizationIds = (user: CurrentUserDto | null) =>
  user?.organizations.map((organization) => organization.id) ?? []

export const getActiveOrganizationId = (user: CurrentUserDto | null) =>
  user?.activeOrganizationId ?? undefined

export const hasCurrentOrganizationAccess = (
  user: CurrentUserDto | null,
  organizationId: string,
  permissionCodes: readonly OrganizationPermissionCode[],
) =>
  permissionCodes.some((permissionCode) =>
    hasCurrentOrganizationPermission(user, organizationId, permissionCode))

export const requireAllPermissions = (c: Context, permissionCodes: readonly AllPermissionCode[]) => {
  const user = getCurrentUser(c)

  if (!user) {
    return jsonError(c, 401, 'UNAUTHORIZED', 'Authentication required')
  }

  if (!hasAnyAllPermission(user, permissionCodes)) {
    return jsonError(c, 403, 'FORBIDDEN', 'Access denied')
  }

  return null
}

export const requireActiveOrganization = (c: Context) => {
  const user = getCurrentUser(c)

  if (!user) {
    return jsonError(c, 401, 'UNAUTHORIZED', 'Authentication required')
  }

  const organizationId = getActiveOrganizationId(user)

  if (!organizationId) {
    return jsonError(c, 400, 'INVALID_REQUEST', 'Active organization is required')
  }

  return organizationId
}

export const requireCurrentOrganizationPermissions = (
  c: Context,
  permissionCodes: readonly OrganizationPermissionCode[],
) => {
  const organizationId = requireActiveOrganization(c)

  if (organizationId instanceof Response) {
    return organizationId
  }

  const accessError = requireCurrentOrganizationMatch(c, organizationId, permissionCodes)

  if (accessError) {
    return accessError
  }

  return organizationId
}

export const requireCurrentOrganizationMatch = (
  c: Context,
  organizationId: string,
  permissionCodes: readonly OrganizationPermissionCode[],
) => {
  const activeOrganizationId = requireActiveOrganization(c)

  if (activeOrganizationId instanceof Response) {
    return activeOrganizationId
  }

  if (activeOrganizationId !== organizationId) {
    return jsonError(c, 403, 'FORBIDDEN', 'Access denied')
  }

  const user = getCurrentUser(c)

  if (!user) {
    return jsonError(c, 401, 'UNAUTHORIZED', 'Authentication required')
  }

  if (!hasCurrentOrganizationAccess(user, organizationId, permissionCodes)) {
    return jsonError(c, 403, 'FORBIDDEN', 'Access denied')
  }

  return null
}
