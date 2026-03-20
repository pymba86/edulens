import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'

import type { AppBindings } from '../../types/app.js'

import { AppDeps } from '../../deps.js'
import { requireCurrentOrganizationMatch } from '../../utils/auth.js'
import { jsonError, jsonOk } from '../../utils/response.js'

const auditQuerySchema = z.object({
  entityType: z.string().min(1),
  entityId: z.string().min(1),
})

const uuidSchema = z.string().uuid()

export const createOrganizationAuditRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()
  const auditReadPermissions = ['audit_read_current'] as const

  router.get('/', zValidator('query', auditQuerySchema), async (c) => {
    const { entityType, entityId } = c.req.valid('query')

    if (entityType === 'organization') {
      if (!uuidSchema.safeParse(entityId).success) {
        return jsonError(c, 400, 'VALIDATION_ERROR', 'Invalid organization id')
      }

      const accessError = requireCurrentOrganizationMatch(c, entityId, auditReadPermissions)

      if (accessError) {
        return accessError
      }
    } else if (entityType === 'employee') {
      if (!uuidSchema.safeParse(entityId).success) {
        return jsonError(c, 400, 'VALIDATION_ERROR', 'Invalid employee id')
      }

      const employee = await libraries.employees.getEmployeeById(entityId)

      if (!employee) {
        return jsonError(c, 404, 'NOT_FOUND', 'Employee not found')
      }

      const accessError = requireCurrentOrganizationMatch(
        c,
        employee.organizationId,
        auditReadPermissions,
      )

      if (accessError) {
        return accessError
      }
    } else {
      return jsonError(c, 400, 'INVALID_REQUEST', 'Organization audit supports only organization and employee entities')
    }

    return jsonOk(c, await libraries.audit.listByEntity(entityType, entityId))
  })

  return router
}
