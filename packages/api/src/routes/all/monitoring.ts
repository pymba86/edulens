import { Hono } from 'hono'

import type { AppBindings } from '../../types/app.js'

import { AppDeps } from '../../deps.js'
import { requireAllPermissions } from '../../utils/auth.js'
import { jsonOk } from '../../utils/response.js'

export const createMonitoringRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()
  const monitoringReadPermissions = ['monitoring_read_all'] as const

  router.get('/dashboard', async (c) => {
    const accessError = requireAllPermissions(c, monitoringReadPermissions)

    if (accessError) {
      return accessError
    }

    return jsonOk(
      c,
      await libraries.monitoring.getDashboard(
        c.req.query('reportingPeriodId'),
        undefined,
      ),
    )
  })

  router.get('/summary', async (c) => {
    const accessError = requireAllPermissions(c, monitoringReadPermissions)

    if (accessError) {
      return accessError
    }

    return jsonOk(
      c,
      await libraries.monitoring.getSummary(
        c.req.query('reportingPeriodId'),
        undefined,
      ),
    )
  })

  router.get('/risks', async (c) => {
    const accessError = requireAllPermissions(c, monitoringReadPermissions)

    if (accessError) {
      return accessError
    }

    return jsonOk(
      c,
      await libraries.monitoring.getRisks(
        c.req.query('reportingPeriodId'),
        undefined,
      ),
    )
  })

  router.get('/dynamics', async (c) => {
    const accessError = requireAllPermissions(c, monitoringReadPermissions)

    if (accessError) {
      return accessError
    }

    return jsonOk(c, await libraries.monitoring.getDynamics())
  })

  return router
}
