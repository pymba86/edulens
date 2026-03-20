import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'

import type { AppBindings } from '../../types/app.js'

import { AppDeps } from '../../deps.js'
import { requireCurrentOrganizationPermissions } from '../../utils/auth.js'
import { jsonOk } from '../../utils/response.js'

const exportSchema = z.object({
  format: z.literal('xlsx'),
  reportingPeriodId: z.string().uuid().optional(),
})

export const createOrganizationReportRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()

  router.get('/summary', async (c) => {
    const organizationIdOrError = requireCurrentOrganizationPermissions(c, ['reports_read_current'])

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    return jsonOk(
      c,
      await libraries.reports.getSummaryReport(
        c.req.query('reportingPeriodId'),
        organizationIdOrError,
      ),
    )
  })

  router.post('/export', zValidator('json', exportSchema), async (c) => {
    const organizationIdOrError = requireCurrentOrganizationPermissions(c, ['reports_export_current'])

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    return jsonOk(
      c,
      await libraries.reports.exportReport(
        c.req.valid('json'),
        organizationIdOrError,
      ),
    )
  })

  return router
}
