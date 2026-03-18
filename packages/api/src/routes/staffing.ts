import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'

import type { AppBindings } from '../types/app.js'

import { AppDeps } from '../deps.js'
import { getCurrentUser, requireOrganizationAccess } from '../utils/auth.js'
import { jsonError, jsonOk } from '../utils/response.js'
import { createStaffingUnitSchema, updateStaffingUnitSchema } from '../validators/staffing.js'

export const createStaffingRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()

  router.get('/organization/:organizationId', async (c) => {
    const organizationId = c.req.param('organizationId')
    const accessError = requireOrganizationAccess(c, organizationId)

    if (accessError) {
      return accessError
    }

    return jsonOk(
      c,
      await libraries.staffing.listByOrganization(
        organizationId,
        c.req.query('reportingPeriodId'),
      ),
    )
  })

  router.post('/', zValidator('json', createStaffingUnitSchema), async (c) => {
    const payload = c.req.valid('json')
    const accessError = requireOrganizationAccess(c, payload.organizationId)

    if (accessError) {
      return accessError
    }

    const currentUser = getCurrentUser(c)

    return jsonOk(
      c,
      await libraries.staffing.createStaffingUnit(payload, currentUser?.id),
      201,
    )
  })

  router.patch('/:id', zValidator('json', updateStaffingUnitSchema), async (c) => {
    const existing = await libraries.staffing.getStaffingUnitById(c.req.param('id'))

    if (!existing) {
      return jsonError(c, 404, 'NOT_FOUND', 'Staffing unit not found')
    }

    const organizationId = c.req.valid('json').organizationId ?? existing.organizationId
    const accessError = requireOrganizationAccess(c, organizationId)

    if (accessError) {
      return accessError
    }

    const currentUser = getCurrentUser(c)
    const updated = await libraries.staffing.updateStaffingUnit(
      c.req.param('id'),
      c.req.valid('json'),
      currentUser?.id,
    )

    if (!updated) {
      return jsonError(c, 404, 'NOT_FOUND', 'Staffing unit not found')
    }

    return jsonOk(c, updated)
  })

  router.delete('/:id', async (c) => {
    const existing = await libraries.staffing.getStaffingUnitById(c.req.param('id'))

    if (!existing) {
      return jsonError(c, 404, 'NOT_FOUND', 'Staffing unit not found')
    }

    const accessError = requireOrganizationAccess(c, existing.organizationId)

    if (accessError) {
      return accessError
    }

    const currentUser = getCurrentUser(c)
    const deleted = await libraries.staffing.deleteStaffingUnit(c.req.param('id'), currentUser?.id)

    return jsonOk(c, deleted)
  })

  return router
}
