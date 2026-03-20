import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'

import type { AppBindings } from '../../types/app.js'

import { AppDeps } from '../../deps.js'
import { requireAllPermissions } from '../../utils/auth.js'
import { jsonOk } from '../../utils/response.js'

const exportSchema = z.object({
  format: z.literal('xlsx'),
  reportingPeriodId: z.string().uuid().optional(),
})

export const createReportRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()

  router.get('/summary', async (c) => {
    const accessError = requireAllPermissions(c, ['reports_read_all'])

    if (accessError) {
      return accessError
    }

    return jsonOk(
      c,
      await libraries.reports.getSummaryReport(
        c.req.query('reportingPeriodId'),
        undefined,
      ),
    )
  })

  router.post('/export', zValidator('json', exportSchema), async (c) => {
    const accessError = requireAllPermissions(c, ['reports_export_all'])

    if (accessError) {
      return accessError
    }

    return jsonOk(
      c,
      await libraries.reports.exportReport(
        c.req.valid('json'),
        undefined,
      ),
    )
  })

  return router
}
