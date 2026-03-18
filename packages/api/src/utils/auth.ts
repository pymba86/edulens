import type { Context } from 'hono'

import type { CurrentUserDto, RoleCode } from '@edulens/shared'

import { jsonError } from './response.js'

export const getCurrentUser = (c: Context) => c.get('currentUser') as CurrentUserDto | null

export const requireRoles = (c: Context, allowedRoles: RoleCode[]) => {
  const user = getCurrentUser(c)

  if (!user) {
    return jsonError(c, 401, 'UNAUTHORIZED', 'Authentication required')
  }

  if (!allowedRoles.includes(user.roleCode)) {
    return jsonError(c, 403, 'FORBIDDEN', 'Access denied')
  }

  return null
}

