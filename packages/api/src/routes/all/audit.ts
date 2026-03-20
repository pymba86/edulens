import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'

import type { AppBindings } from '../../types/app.js'

import { AppDeps } from '../../deps.js'
import { requireAllPermissions } from '../../utils/auth.js'
import { jsonOk } from '../../utils/response.js'

const auditQuerySchema = z.object({
  entityType: z.string().min(1),
  entityId: z.string().min(1),
})

export const createAuditRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()

  router.get('/', zValidator('query', auditQuerySchema), async (c) => {
    const accessError = requireAllPermissions(c, ['audit_read_all'])

    if (accessError) {
      return accessError
    }

    const { entityType, entityId } = c.req.valid('query')

    return jsonOk(c, await libraries.audit.listByEntity(entityType, entityId))
  })

  return router
}
