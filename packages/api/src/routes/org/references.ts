import { Hono, type Context } from 'hono'

import type { AppBindings } from '../../types/app.js'

import { AppDeps } from '../../deps.js'
import { requireCurrentOrganizationPermissions } from '../../utils/auth.js'
import { jsonOk } from '../../utils/response.js'

export const createOrganizationReferenceRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()
  const requireReadAccess = (c: Context) =>
    requireCurrentOrganizationPermissions(c, ['references_read_current'])

  router.get('/organization-types', async (c) => {
    const organizationIdOrError = requireReadAccess(c)

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    return jsonOk(c, await libraries.references.listOrganizationTypes())
  })

  router.get('/positions', async (c) => {
    const organizationIdOrError = requireReadAccess(c)

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    return jsonOk(c, await libraries.references.listPositions())
  })

  router.get('/specialties', async (c) => {
    const organizationIdOrError = requireReadAccess(c)

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    return jsonOk(c, await libraries.references.listSpecialties())
  })

  router.get('/qualification-categories', async (c) => {
    const organizationIdOrError = requireReadAccess(c)

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    return jsonOk(c, await libraries.references.listQualificationCategories())
  })

  router.get('/education-types', async (c) => {
    const organizationIdOrError = requireReadAccess(c)

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    return jsonOk(c, await libraries.references.listEducationTypes())
  })

  router.get('/risk-rules', async (c) => {
    const organizationIdOrError = requireReadAccess(c)

    if (organizationIdOrError instanceof Response) {
      return organizationIdOrError
    }

    return jsonOk(c, await libraries.references.listRiskRules())
  })

  return router
}
