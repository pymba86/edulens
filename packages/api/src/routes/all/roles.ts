import { Hono, type Context } from 'hono'
import { zValidator } from '@hono/zod-validator'

import type { AppBindings } from '../../types/app.js'

import { AppDeps } from '../../deps.js'
import { RoleConflictError, RoleValidationError } from '../../libraries/rbac.js'
import { getCurrentUser, requireAllPermissions } from '../../utils/auth.js'
import { jsonError, jsonOk } from '../../utils/response.js'
import { assignRolePermissionsSchema, createRoleSchema, updateRoleSchema } from '../../validators/rbac.js'

const handleRoleMutationError = (c: Context, error: unknown) => {
  if (error instanceof RoleConflictError) {
    return jsonError(c, 409, 'CONFLICT', error.message)
  }

  if (error instanceof RoleValidationError) {
    return jsonError(c, 400, 'VALIDATION_ERROR', error.message)
  }

  throw error
}

export const createRoleRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()

  router.get('/permissions', async (c) => {
    const accessError = requireAllPermissions(c, ['roles_read_all', 'roles_manage_all'])

    if (accessError) {
      return accessError
    }

    return jsonOk(c, await libraries.rbac.listPermissions())
  })

  router.get('/', async (c) => {
    const accessError = requireAllPermissions(c, ['roles_read_all', 'roles_manage_all'])

    if (accessError) {
      return accessError
    }

    return jsonOk(c, await libraries.rbac.listRoles())
  })

  router.get('/:id', async (c) => {
    const accessError = requireAllPermissions(c, ['roles_read_all', 'roles_manage_all'])

    if (accessError) {
      return accessError
    }

    const role = await libraries.rbac.getRoleById(c.req.param('id'))

    if (!role) {
      return jsonError(c, 404, 'NOT_FOUND', 'Роль не найдена')
    }

    return jsonOk(c, role)
  })

  router.post('/', zValidator('json', createRoleSchema), async (c) => {
    const accessError = requireAllPermissions(c, ['roles_manage_all'])

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)

      return jsonOk(
        c,
        await libraries.rbac.createRole(c.req.valid('json'), currentUser?.id),
        201,
      )
    } catch (error) {
      return handleRoleMutationError(c, error)
    }
  })

  router.patch('/:id', zValidator('json', updateRoleSchema), async (c) => {
    const accessError = requireAllPermissions(c, ['roles_manage_all'])

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const role = await libraries.rbac.updateRole(
        c.req.param('id'),
        c.req.valid('json'),
        currentUser?.id,
      )

      if (!role) {
        return jsonError(c, 404, 'NOT_FOUND', 'Роль не найдена')
      }

      return jsonOk(c, role)
    } catch (error) {
      return handleRoleMutationError(c, error)
    }
  })

  router.put('/:id/permissions', zValidator('json', assignRolePermissionsSchema), async (c) => {
    const accessError = requireAllPermissions(c, ['roles_manage_all'])

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const role = await libraries.rbac.assignRolePermissions(
        c.req.param('id'),
        c.req.valid('json'),
        currentUser?.id,
      )

      if (!role) {
        return jsonError(c, 404, 'NOT_FOUND', 'Роль не найдена')
      }

      return jsonOk(c, role)
    } catch (error) {
      return handleRoleMutationError(c, error)
    }
  })

  router.delete('/:id', async (c) => {
    const accessError = requireAllPermissions(c, ['roles_manage_all'])

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const result = await libraries.rbac.deleteRole(c.req.param('id'), currentUser?.id)

      if (!result) {
        return jsonError(c, 404, 'NOT_FOUND', 'Роль не найдена')
      }

      return jsonOk(c, result)
    } catch (error) {
      return handleRoleMutationError(c, error)
    }
  })

  return router
}
