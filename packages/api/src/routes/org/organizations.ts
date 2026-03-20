import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'

import type { AppBindings } from '../../types/app.js'

import { AppDeps } from '../../deps.js'
import {
  getCurrentUser,
  requireCurrentOrganizationMatch,
} from '../../utils/auth.js'
import { jsonError, jsonOk } from '../../utils/response.js'
import { updateOrganizationSchema } from '../../validators/organizations.js'

export const createOrganizationRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()
  const organizationReadPermissions = ['organizations_read_current', 'organizations_manage_current'] as const
  const organizationManagePermissions = ['organizations_manage_current'] as const

  router.get('/', async (c) => {
    const currentUser = getCurrentUser(c)

    if (!currentUser) {
      return jsonError(c, 401, 'UNAUTHORIZED', 'Authentication required')
    }

    if (currentUser.organizations.length === 0) {
      return jsonOk(c, [])
    }

    const organizations = await libraries.organizations.listOrganizations()
    const organizationIds = new Set(currentUser.organizations.map((organization) => organization.id))

    return jsonOk(
      c,
      organizations.filter((organization) => organizationIds.has(organization.id)),
    )
  })

  router.get('/:id', async (c) => {
    const accessError = requireCurrentOrganizationMatch(
      c,
      c.req.param('id'),
      organizationReadPermissions,
    )

    if (accessError) {
      return accessError
    }

    const organization = await libraries.organizations.getOrganizationById(c.req.param('id'))

    if (!organization) {
      return jsonError(c, 404, 'NOT_FOUND', 'Organization not found')
    }

    return jsonOk(c, organization)
  })

  router.patch('/:id', zValidator('json', updateOrganizationSchema), async (c) => {
    const accessError = requireCurrentOrganizationMatch(
      c,
      c.req.param('id'),
      organizationManagePermissions,
    )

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
