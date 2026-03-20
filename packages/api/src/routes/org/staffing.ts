import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'

import type { AppBindings } from '../../types/app.js'

import { AppDeps } from '../../deps.js'
import {
  getCurrentUser,
  requireCurrentOrganizationMatch,
} from '../../utils/auth.js'
import { jsonError, jsonOk } from '../../utils/response.js'
import { createStaffingUnitSchema, updateStaffingUnitSchema } from '../../validators/staffing.js'

export const createOrganizationStaffingRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()
  const staffingReadPermissions = ['staffing_read_current', 'staffing_manage_current'] as const
  const staffingManagePermissions = ['staffing_manage_current'] as const

  router.get('/organization/:organizationId', async (c) => {
    const organizationId = c.req.param('organizationId')
    const accessError = requireCurrentOrganizationMatch(c, organizationId, staffingReadPermissions)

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
    const accessError = requireCurrentOrganizationMatch(
      c,
      payload.organizationId,
      staffingManagePermissions,
    )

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
    const accessError = requireCurrentOrganizationMatch(
      c,
      organizationId,
      staffingManagePermissions,
    )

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

    const accessError = requireCurrentOrganizationMatch(
      c,
      existing.organizationId,
      staffingManagePermissions,
    )

    if (accessError) {
      return accessError
    }

    const currentUser = getCurrentUser(c)
    const deleted = await libraries.staffing.deleteStaffingUnit(c.req.param('id'), currentUser?.id)

    return jsonOk(c, deleted)
  })

  return router
}
