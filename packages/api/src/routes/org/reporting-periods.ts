import { Hono, type Context } from 'hono'
import { zValidator } from '@hono/zod-validator'

import type { AppBindings } from '../../types/app.js'

import { AppDeps } from '../../deps.js'
import {
  getCurrentUser,
  requireCurrentOrganizationMatch,
  requireCurrentOrganizationPermissions,
} from '../../utils/auth.js'
import { jsonError, jsonOk } from '../../utils/response.js'
import { submitSubmissionSchema } from '../../validators/reporting-periods.js'

export const createOrganizationReportingPeriodRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()
  const reportingPeriodReadPermissions = [
    'reporting_periods_read_current',
    'reporting_periods_submit_current',
  ] as const
  const reportingPeriodSubmitPermissions = ['reporting_periods_submit_current'] as const
  const resolveActiveOrganizationId = (c: Context) =>
    requireCurrentOrganizationPermissions(c, reportingPeriodReadPermissions)

  router.get('/', async (c) => {
    const organizationIdOrError = resolveActiveOrganizationId(c)

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    return jsonOk(
      c,
      await libraries.reportingPeriods.listReportingPeriods(organizationIdOrError),
    )
  })

  router.get('/:id/submissions', async (c) => {
    const requestedOrganizationId = c.req.query('organizationId')

    if (requestedOrganizationId) {
      const accessError = requireCurrentOrganizationMatch(
        c,
        requestedOrganizationId,
        reportingPeriodReadPermissions,
      )

      if (accessError) {
        return accessError
      }

      return jsonOk(
        c,
        await libraries.reportingPeriods.listSubmissions(c.req.param('id'), requestedOrganizationId),
      )
    }

    const organizationIdOrError = resolveActiveOrganizationId(c)

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    return jsonOk(
      c,
      await libraries.reportingPeriods.listSubmissions(c.req.param('id'), organizationIdOrError),
    )
  })

  router.post('/:id/submit', zValidator('json', submitSubmissionSchema), async (c) => {
    const organizationIdOrError = requireCurrentOrganizationPermissions(
      c,
      reportingPeriodSubmitPermissions,
    )

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    const requestedOrganizationId = c.req.valid('json').organizationId

    if (requestedOrganizationId && requestedOrganizationId !== organizationIdOrError) {
      return jsonError(c, 403, 'FORBIDDEN', 'Access denied')
    }

    const currentUser = getCurrentUser(c)
    const submission = await libraries.reportingPeriods.submitOrganizationData(
      c.req.param('id'),
      organizationIdOrError,
      currentUser?.id,
    )

    if (!submission) {
      return jsonError(c, 400, 'INVALID_STATE', 'Reporting period is unavailable for submission')
    }

    return jsonOk(c, submission)
  })

  return router
}
