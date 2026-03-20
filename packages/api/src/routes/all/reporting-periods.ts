import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'

import type { AppBindings } from '../../types/app.js'

import { AppDeps } from '../../deps.js'
import { getCurrentUser, requireAllPermissions } from '../../utils/auth.js'
import { jsonError, jsonOk } from '../../utils/response.js'
import {
  createReportingPeriodSchema,
  reviewSubmissionSchema,
  updateReportingPeriodSchema,
} from '../../validators/reporting-periods.js'

export const createReportingPeriodRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()
  const reportingPeriodReadPermissions = [
    'reporting_periods_read_all',
    'reporting_periods_manage_all',
    'reporting_periods_review_all',
  ] as const

  router.get('/', async (c) => {
    const accessError = requireAllPermissions(c, reportingPeriodReadPermissions)

    if (accessError) {
      return accessError
    }

    return jsonOk(c, await libraries.reportingPeriods.listReportingPeriods())
  })

  router.post('/', zValidator('json', createReportingPeriodSchema), async (c) => {
    const accessError = requireAllPermissions(c, ['reporting_periods_manage_all'])

    if (accessError) {
      return accessError
    }

    const currentUser = getCurrentUser(c)

    return jsonOk(
      c,
      await libraries.reportingPeriods.createReportingPeriod(c.req.valid('json'), currentUser?.id),
      201,
    )
  })

  router.patch('/:id', zValidator('json', updateReportingPeriodSchema), async (c) => {
    const accessError = requireAllPermissions(c, ['reporting_periods_manage_all'])

    if (accessError) {
      return accessError
    }

    const currentUser = getCurrentUser(c)
    const period = await libraries.reportingPeriods.updateReportingPeriod(
      c.req.param('id'),
      c.req.valid('json'),
      currentUser?.id,
    )

    if (!period) {
      return jsonError(c, 404, 'NOT_FOUND', 'Reporting period not found')
    }

    return jsonOk(c, period)
  })

  router.get('/:id/submissions', async (c) => {
    const accessError = requireAllPermissions(c, reportingPeriodReadPermissions)

    if (accessError) {
      return accessError
    }

    return jsonOk(
      c,
      await libraries.reportingPeriods.listSubmissions(c.req.param('id'), c.req.query('organizationId')),
    )
  })

  router.post('/:id/review', zValidator('json', reviewSubmissionSchema), async (c) => {
    const accessError = requireAllPermissions(c, ['reporting_periods_review_all'])

    if (accessError) {
      return accessError
    }

    const currentUser = getCurrentUser(c)
    const submission = await libraries.reportingPeriods.reviewSubmission(
      c.req.param('id'),
      c.req.valid('json'),
      currentUser?.id,
    )

    if (!submission) {
      return jsonError(c, 404, 'NOT_FOUND', 'Submission not found')
    }

    return jsonOk(c, submission)
  })

  return router
}
