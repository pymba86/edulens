import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'

import type { AppBindings } from '../../types/app.js'

import { AppDeps } from '../../deps.js'
import { getCurrentUser, requireAllPermissions } from '../../utils/auth.js'
import { jsonError, jsonOk } from '../../utils/response.js'
import {
  createOrganizationSchema,
  updateOrganizationSchema,
} from '../../validators/organizations.js'

export const createOrganizationRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()
  const organizationReadPermissions = ['organizations_read_all', 'organizations_manage_all'] as const

  router.get('/', async (c) => {
    const accessError = requireAllPermissions(c, organizationReadPermissions)

    if (accessError) {
      return accessError
    }

    return jsonOk(c, await libraries.organizations.listOrganizations())
  })

  router.get('/types', async (c) => {
    const accessError = requireAllPermissions(c, [
      'references_read_all',
      'references_manage_all',
      'organizations_manage_all',
    ])

    if (accessError) {
      return accessError
    }

    return jsonOk(c, await libraries.organizations.listOrganizationTypes())
  })

  router.get('/:id', async (c) => {
    const accessError = requireAllPermissions(c, organizationReadPermissions)

    if (accessError) {
      return accessError
    }

    const organization = await libraries.organizations.getOrganizationById(c.req.param('id'))

    if (!organization) {
      return jsonError(c, 404, 'NOT_FOUND', 'Organization not found')
    }

    return jsonOk(c, organization)
  })

  router.post('/', zValidator('json', createOrganizationSchema), async (c) => {
    const accessError = requireAllPermissions(c, ['organizations_manage_all'])

    if (accessError) {
      return accessError
    }

    const currentUser = getCurrentUser(c)
    const organization = await libraries.organizations.createOrganization(
      c.req.valid('json'),
      currentUser?.id,
    )

    return jsonOk(c, organization, 201)
  })

  router.patch('/:id', zValidator('json', updateOrganizationSchema), async (c) => {
    const accessError = requireAllPermissions(c, ['organizations_manage_all'])

    if (accessError) {
      return accessError
    }

    const currentUser = getCurrentUser(c)
    const organization = await libraries.organizations.updateOrganization(
      c.req.param('id'),
      c.req.valid('json'),
      currentUser?.id,
    )

    if (!organization) {
      return jsonError(c, 404, 'NOT_FOUND', 'Organization not found')
    }

    return jsonOk(c, organization)
  })

  return router
}
