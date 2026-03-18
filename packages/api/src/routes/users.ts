import { Hono, type Context } from 'hono'
import { zValidator } from '@hono/zod-validator'

import type { AppBindings } from '../types/app.js'

import { AppDeps } from '../deps.js'
import { UserAccountConflictError, UserAccountValidationError } from '../libraries/users.js'
import { getCurrentUser, requireRoles } from '../utils/auth.js'
import { jsonError, jsonOk } from '../utils/response.js'
import { createUserSchema, updateUserSchema } from '../validators/users.js'

const handleUserMutationError = (c: Context, error: unknown) => {
  if (error instanceof UserAccountConflictError) {
    return jsonError(c, 409, 'CONFLICT', error.message)
  }

  if (error instanceof UserAccountValidationError) {
    return jsonError(c, 400, 'VALIDATION_ERROR', error.message)
  }

  throw error
}

export const createUserRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()

  router.get('/', async (c) => {
    const accessError = requireRoles(c, ['admin'])

    if (accessError) {
      return accessError
    }

    return jsonOk(c, await libraries.users.listUsers())
  })

  router.get('/roles', async (c) => {
    const accessError = requireRoles(c, ['admin'])

    if (accessError) {
      return accessError
    }

    return jsonOk(c, await libraries.users.listRoles())
  })

  router.get('/:id', async (c) => {
    const accessError = requireRoles(c, ['admin'])

    if (accessError) {
      return accessError
    }

    const user = await libraries.users.getUserById(c.req.param('id'))

    if (!user) {
      return jsonError(c, 404, 'NOT_FOUND', 'Пользователь не найден')
    }

    return jsonOk(c, user)
  })

  router.post('/', zValidator('json', createUserSchema), async (c) => {
    const accessError = requireRoles(c, ['admin'])

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      return jsonOk(
        c,
        await libraries.users.createUser(c.req.valid('json'), currentUser?.id),
        201,
      )
    } catch (error) {
      return handleUserMutationError(c, error)
    }
  })

  router.patch('/:id', zValidator('json', updateUserSchema), async (c) => {
    const accessError = requireRoles(c, ['admin'])

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const user = await libraries.users.updateUser(
        c.req.param('id'),
        c.req.valid('json'),
        currentUser?.id,
      )

      if (!user) {
        return jsonError(c, 404, 'NOT_FOUND', 'Пользователь не найден')
      }

      return jsonOk(c, user)
    } catch (error) {
      return handleUserMutationError(c, error)
    }
  })

  return router
}
