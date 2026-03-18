import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'

import type { AppBindings } from '../types/app.js'

import { AppDeps } from '../deps.js'
import {
  canAccessOrganization,
  getActiveOrganizationId,
  getCurrentUser,
  requireOrganizationAccess,
  requireRoles,
} from '../utils/auth.js'
import { jsonError, jsonOk } from '../utils/response.js'
import {
  createReportingPeriodSchema,
  reviewSubmissionSchema,
  submitSubmissionSchema,
  updateReportingPeriodSchema,
} from '../validators/reporting-periods.js'

export const createReportingPeriodRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()

  router.get('/', async (c) => {
    const currentUser = getCurrentUser(c)
    const organizationId = currentUser?.roleCode === 'organization_operator'
      ? getActiveOrganizationId(currentUser)
      : undefined

    return jsonOk(c, await libraries.reportingPeriods.listReportingPeriods(organizationId))
  })

  router.post('/', zValidator('json', createReportingPeriodSchema), async (c) => {
    const accessError = requireRoles(c, ['admin', 'committee_specialist'])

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
    const accessError = requireRoles(c, ['admin', 'committee_specialist'])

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
    const currentUser = getCurrentUser(c)

    if (!currentUser) {
      return jsonError(c, 401, 'UNAUTHORIZED', 'Authentication required')
    }

    const requestedOrganizationId = c.req.query('organizationId')
    const organizationId = currentUser.roleCode === 'organization_operator'
      ? requestedOrganizationId ?? getActiveOrganizationId(currentUser)
      : requestedOrganizationId

    if (
      requestedOrganizationId
      && currentUser.roleCode === 'organization_operator'
      && !canAccessOrganization(currentUser, requestedOrganizationId)
    ) {
      return jsonError(c, 403, 'FORBIDDEN', 'Access denied')
    }

    return jsonOk(
      c,
      await libraries.reportingPeriods.listSubmissions(c.req.param('id'), organizationId),
    )
  })

  router.post('/:id/submit', zValidator('json', submitSubmissionSchema), async (c) => {
    const currentUser = getCurrentUser(c)
    const organizationId = c.req.valid('json').organizationId ?? getActiveOrganizationId(currentUser) ?? null

    if (!organizationId) {
      return jsonError(c, 400, 'INVALID_REQUEST', 'Organization is required')
    }

    const accessError = requireOrganizationAccess(c, organizationId)

    if (accessError) {
      return accessError
    }

    const submission = await libraries.reportingPeriods.submitOrganizationData(
      c.req.param('id'),
      organizationId,
      currentUser?.id,
    )

    if (!submission) {
      return jsonError(c, 400, 'INVALID_STATE', 'Reporting period is unavailable for submission')
    }

    return jsonOk(c, submission)
  })

  router.post('/:id/review', zValidator('json', reviewSubmissionSchema), async (c) => {
    const accessError = requireRoles(c, ['admin', 'committee_specialist'])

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
