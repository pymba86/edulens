import type { Context } from 'hono'

import type { CurrentUserDto, RoleCode } from '@edulens/shared'

import { jsonError } from './response.js'

export const getCurrentUser = (c: Context) => c.get('currentUser') as CurrentUserDto | null

export const hasRole = (user: CurrentUserDto | null, allowedRoles: RoleCode[]) =>
  Boolean(user && allowedRoles.includes(user.roleCode))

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

  return user.roleCode === 'organization_operator' && user.organizationId === organizationId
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
