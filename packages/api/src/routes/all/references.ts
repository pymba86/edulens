import { Hono, type Context } from 'hono'
import { zValidator } from '@hono/zod-validator'

import type { AppBindings } from '../../types/app.js'

import { AppDeps } from '../../deps.js'
import { ReferenceConflictError, ReferenceInUseError } from '../../libraries/references.js'
import {
  getCurrentUser,
  requireAllPermissions,
} from '../../utils/auth.js'
import { jsonError, jsonOk } from '../../utils/response.js'
import {
  createEducationTypeSchema,
  createOrganizationTypeSchema,
  createPositionSchema,
  createQualificationCategorySchema,
  createRiskRuleSchema,
  createSpecialtySchema,
  updateEducationTypeSchema,
  updateOrganizationTypeSchema,
  updatePositionSchema,
  updateQualificationCategorySchema,
  updateRiskRuleSchema,
  updateSpecialtySchema,
} from '../../validators/references.js'

const handleReferenceMutationError = (c: Context, error: unknown) => {
  if (error instanceof ReferenceConflictError) {
    return jsonError(c, 409, 'CONFLICT', error.message)
  }

  if (error instanceof ReferenceInUseError) {
    return jsonError(c, 409, 'REFERENCE_IN_USE', error.message)
  }

  throw error
}

export const createReferenceRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>()
  const requireReadAccess = (c: Context) =>
    requireAllPermissions(c, ['references_read_all', 'references_manage_all'])

  const requireManageAccess = (c: Context) =>
    requireAllPermissions(c, ['references_manage_all'])

  router.get('/organization-types', async (c) => {
    const accessError = requireReadAccess(c)

    if (accessError) {
      return accessError
    }

    return jsonOk(c, await libraries.references.listOrganizationTypes())
  })

  router.post('/organization-types', zValidator('json', createOrganizationTypeSchema), async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      return jsonOk(
        c,
        await libraries.references.createOrganizationType(c.req.valid('json'), currentUser?.id),
        201,
      )
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.patch('/organization-types/:id', zValidator('json', updateOrganizationTypeSchema), async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const organizationType = await libraries.references.updateOrganizationType(
        c.req.param('id'),
        c.req.valid('json'),
        currentUser?.id,
      )

      if (!organizationType) {
        return jsonError(c, 404, 'NOT_FOUND', 'Тип организации не найден')
      }

      return jsonOk(c, organizationType)
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.delete('/organization-types/:id', async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const deleted = await libraries.references.deleteOrganizationType(
        c.req.param('id'),
        currentUser?.id,
      )

      if (!deleted) {
        return jsonError(c, 404, 'NOT_FOUND', 'Тип организации не найден')
      }

      return jsonOk(c, { id: c.req.param('id') })
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.get('/positions', async (c) => {
    const accessError = requireReadAccess(c)

    if (accessError) {
      return accessError
    }

    return jsonOk(c, await libraries.references.listPositions())
  })

  router.post('/positions', zValidator('json', createPositionSchema), async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      return jsonOk(
        c,
        await libraries.references.createPosition(c.req.valid('json'), currentUser?.id),
        201,
      )
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.patch('/positions/:id', zValidator('json', updatePositionSchema), async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const position = await libraries.references.updatePosition(
        c.req.param('id'),
        c.req.valid('json'),
        currentUser?.id,
      )

      if (!position) {
        return jsonError(c, 404, 'NOT_FOUND', 'Должность не найдена')
      }

      return jsonOk(c, position)
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.delete('/positions/:id', async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const deleted = await libraries.references.deletePosition(
        c.req.param('id'),
        currentUser?.id,
      )

      if (!deleted) {
        return jsonError(c, 404, 'NOT_FOUND', 'Должность не найдена')
      }

      return jsonOk(c, { id: c.req.param('id') })
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.get('/specialties', async (c) => {
    const accessError = requireReadAccess(c)

    if (accessError) {
      return accessError
    }

    return jsonOk(c, await libraries.references.listSpecialties())
  })

  router.post('/specialties', zValidator('json', createSpecialtySchema), async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      return jsonOk(
        c,
        await libraries.references.createSpecialty(c.req.valid('json'), currentUser?.id),
        201,
      )
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.patch('/specialties/:id', zValidator('json', updateSpecialtySchema), async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const specialty = await libraries.references.updateSpecialty(
        c.req.param('id'),
        c.req.valid('json'),
        currentUser?.id,
      )

      if (!specialty) {
        return jsonError(c, 404, 'NOT_FOUND', 'Специальность не найдена')
      }

      return jsonOk(c, specialty)
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.delete('/specialties/:id', async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const deleted = await libraries.references.deleteSpecialty(
        c.req.param('id'),
        currentUser?.id,
      )

      if (!deleted) {
        return jsonError(c, 404, 'NOT_FOUND', 'Специальность не найдена')
      }

      return jsonOk(c, { id: c.req.param('id') })
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.get('/qualification-categories', async (c) => {
    const accessError = requireReadAccess(c)

    if (accessError) {
      return accessError
    }

    return jsonOk(c, await libraries.references.listQualificationCategories())
  })

  router.post('/qualification-categories', zValidator('json', createQualificationCategorySchema), async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      return jsonOk(
        c,
        await libraries.references.createQualificationCategory(c.req.valid('json'), currentUser?.id),
        201,
      )
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.patch('/qualification-categories/:id', zValidator('json', updateQualificationCategorySchema), async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const category = await libraries.references.updateQualificationCategory(
        c.req.param('id'),
        c.req.valid('json'),
        currentUser?.id,
      )

      if (!category) {
        return jsonError(c, 404, 'NOT_FOUND', 'Квалификационная категория не найдена')
      }

      return jsonOk(c, category)
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.delete('/qualification-categories/:id', async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const deleted = await libraries.references.deleteQualificationCategory(
        c.req.param('id'),
        currentUser?.id,
      )

      if (!deleted) {
        return jsonError(c, 404, 'NOT_FOUND', 'Квалификационная категория не найдена')
      }

      return jsonOk(c, { id: c.req.param('id') })
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.get('/education-types', async (c) => {
    const accessError = requireReadAccess(c)

    if (accessError) {
      return accessError
    }

    return jsonOk(c, await libraries.references.listEducationTypes())
  })

  router.post('/education-types', zValidator('json', createEducationTypeSchema), async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      return jsonOk(
        c,
        await libraries.references.createEducationType(c.req.valid('json'), currentUser?.id),
        201,
      )
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.patch('/education-types/:id', zValidator('json', updateEducationTypeSchema), async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const educationType = await libraries.references.updateEducationType(
        c.req.param('id'),
        c.req.valid('json'),
        currentUser?.id,
      )

      if (!educationType) {
        return jsonError(c, 404, 'NOT_FOUND', 'Тип образования не найден')
      }

      return jsonOk(c, educationType)
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.delete('/education-types/:id', async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const deleted = await libraries.references.deleteEducationType(
        c.req.param('id'),
        currentUser?.id,
      )

      if (!deleted) {
        return jsonError(c, 404, 'NOT_FOUND', 'Тип образования не найден')
      }

      return jsonOk(c, { id: c.req.param('id') })
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.get('/risk-rules', async (c) => {
    const accessError = requireReadAccess(c)

    if (accessError) {
      return accessError
    }

    return jsonOk(c, await libraries.references.listRiskRules())
  })

  router.post('/risk-rules', zValidator('json', createRiskRuleSchema), async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      return jsonOk(
        c,
        await libraries.references.createRiskRule(c.req.valid('json'), currentUser?.id),
        201,
      )
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.patch('/risk-rules/:id', zValidator('json', updateRiskRuleSchema), async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const riskRule = await libraries.references.updateRiskRule(
        c.req.param('id'),
        c.req.valid('json'),
        currentUser?.id,
      )

      if (!riskRule) {
        return jsonError(c, 404, 'NOT_FOUND', 'Правило риска не найдено')
      }

      return jsonOk(c, riskRule)
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  router.delete('/risk-rules/:id', async (c) => {
    const accessError = requireManageAccess(c)

    if (accessError) {
      return accessError
    }

    try {
      const currentUser = getCurrentUser(c)
      const deleted = await libraries.references.deleteRiskRule(
        c.req.param('id'),
        currentUser?.id,
      )

      if (!deleted) {
        return jsonError(c, 404, 'NOT_FOUND', 'Правило риска не найдено')
      }

      return jsonOk(c, { id: c.req.param('id') })
    } catch (error) {
      return handleReferenceMutationError(c, error)
    }
  })

  return router
}
