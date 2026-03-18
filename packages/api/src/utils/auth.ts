import type { Context } from 'hono'

import type { CurrentUserDto, RoleCode } from '@edulens/shared'

import { jsonError } from './response.js'

export const getCurrentUser = (c: Context) => c.get('currentUser') as CurrentUserDto | null

export const hasRole = (user: CurrentUserDto | null, allowedRoles: RoleCode[]) =>
  Boolean(user && allowedRoles.includes(user.roleCode))

export const getAccessibleOrganizationIds = (user: CurrentUserDto | null) => {
  if (!user || user.roleCode !== 'organization_operator') {
    return []
  }

  const organizationIds = user.organizations.map((organization) => organization.id)

  if (organizationIds.length > 0) {
    return organizationIds
  }

  return user.organizationId ? [user.organizationId] : []
}

export const getActiveOrganizationId = (user: CurrentUserDto | null) => {
  if (!user || user.roleCode !== 'organization_operator') {
    return undefined
  }

  return user.organizationId ?? getAccessibleOrganizationIds(user)[0]
}

export const requireRoles = (c: Context, allowedRoles: RoleCode[]) => {
  const user = getCurrentUser(c)

  if (!user) {
    return jsonError(c, 401, 'UNAUTHORIZED', 'Authentication required')
  }

  if (!hasRole(user, allowedRoles)) {
    return jsonError(c, 403, 'FORBIDDEN', 'Access denied')
  }

  return null
}

export const canAccessOrganization = (
  user: CurrentUserDto | null,
  organizationId: string,
) => {
  if (!user) {
    return false
  }

  if (hasRole(user, ['admin', 'committee_specialist'])) {
    return true
  }

  return user.roleCode === 'organization_operator'
    && getAccessibleOrganizationIds(user).includes(organizationId)
}

export const requireOrganizationAccess = (c: Context, organizationId: string) => {
  const user = getCurrentUser(c)

  if (!user) {
    return jsonError(c, 401, 'UNAUTHORIZED', 'Authentication required')
  }

  if (!canAccessOrganization(user, organizationId)) {
    return jsonError(c, 403, 'FORBIDDEN', 'Access denied')
  }

  return null
}
