import { Hono, type Context } from 'hono'

import type { AppBindings } from '../../types/app.js'

import { AppDeps } from '../../deps.js'
import { requireCurrentOrganizationPermissions } from '../../utils/auth.js'
import { jsonOk } from '../../utils/response.js'

export const createOrganizationMonitoringRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()
  const resolveOrganizationId = (c: Context) =>
    requireCurrentOrganizationPermissions(c, ['monitoring_read_current'])

  router.get('/dashboard', async (c) => {
    const organizationIdOrError = resolveOrganizationId(c)

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    return jsonOk(
      c,
      await libraries.monitoring.getDashboard(
        c.req.query('reportingPeriodId'),
        organizationIdOrError,
      ),
    )
  })

  router.get('/summary', async (c) => {
    const organizationIdOrError = resolveOrganizationId(c)

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    return jsonOk(
      c,
      await libraries.monitoring.getSummary(
        c.req.query('reportingPeriodId'),
        organizationIdOrError,
      ),
    )
  })

  router.get('/risks', async (c) => {
    const organizationIdOrError = resolveOrganizationId(c)

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    return jsonOk(
      c,
      await libraries.monitoring.getRisks(
        c.req.query('reportingPeriodId'),
        organizationIdOrError,
      ),
    )
  })

  router.get('/dynamics', async (c) => {
    const organizationIdOrError = resolveOrganizationId(c)

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    return jsonOk(c, await libraries.monitoring.getDynamics(organizationIdOrError))
  })

  return router
}
