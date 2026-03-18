import { randomUUID } from 'node:crypto'

import type {
  CreateEducationTypeDto,
  CreateOrganizationTypeDto,
  CreatePositionDto,
  CreateQualificationCategoryDto,
  CreateRiskRuleDto,
  CreateSpecialtyDto,
  EducationTypeReferenceDto,
  OrganizationTypeReferenceDto,
  PositionReferenceDto,
  QualificationCategoryReferenceDto,
  RiskRuleReferenceDto,
  SpecialtyReferenceDto,
  UpdateEducationTypeDto,
  UpdateOrganizationTypeDto,
  UpdatePositionDto,
  UpdateQualificationCategoryDto,
  UpdateRiskRuleDto,
  UpdateSpecialtyDto,
} from '@edulens/shared'

import type { Queries } from '../deps.js'
import type { AuditLibrary } from './audit.js'

type OrganizationTypeItem = Awaited<ReturnType<Queries['references']['findOrganizationTypeById']>>
type PositionItem = Awaited<ReturnType<Queries['references']['findPositionById']>>
type SpecialtyItem = Awaited<ReturnType<Queries['references']['findSpecialtyById']>>
type QualificationCategoryItem = Awaited<ReturnType<Queries['references']['findQualificationCategoryById']>>
type EducationTypeItem = Awaited<ReturnType<Queries['references']['findEducationTypeById']>>
type RiskRuleItem = Awaited<ReturnType<Queries['references']['findRiskRuleById']>>

const normalizeCode = (value: string) => value.trim().toLowerCase()
const normalizeName = (value: string) => value.trim()
const requireReferenceResult = <T>(value: T | null, entityLabel: string) => {
  if (!value) {
    throw new Error(`${entityLabel} was not found after mutation`)
  }

  return value
}

const mapOrganizationType = (item: OrganizationTypeItem): OrganizationTypeReferenceDto | null => {
  if (!item) {
    return null
  }

  return {
    id: item.id,
    code: item.code,
    name: item.name,
  }
}

const mapPosition = (item: PositionItem): PositionReferenceDto | null => {
  if (!item) {
    return null
  }

  return {
    id: item.id,
    code: item.code,
    name: item.name,
    isPedagogical: item.isPedagogical,
  }
}

const mapSpecialty = (item: SpecialtyItem): SpecialtyReferenceDto | null => {
  if (!item) {
    return null
  }

  return {
    id: item.id,
    code: item.code,
    name: item.name,
  }
}

const mapQualificationCategory = (
  item: QualificationCategoryItem,
): QualificationCategoryReferenceDto | null => {
  if (!item) {
    return null
  }

  return {
    id: item.id,
    code: item.code,
    name: item.name,
  }
}

const mapEducationType = (item: EducationTypeItem): EducationTypeReferenceDto | null => {
  if (!item) {
    return null
  }

  return {
    id: item.id,
    code: item.code,
    name: item.name,
  }
}

const mapRiskRule = (item: RiskRuleItem): RiskRuleReferenceDto | null => {
  if (!item) {
    return null
  }

  return {
    id: item.id,
    code: item.code,
    name: item.name,
    description: item.description,
    metricCode: item.metricCode,
    operator: item.operator as RiskRuleReferenceDto['operator'],
    threshold: item.threshold,
    severity: item.severity as RiskRuleReferenceDto['severity'],
    isActive: item.isActive,
  }
}

const ensureUniqueCode = async (options: {
  code: string
  currentId?: string
  findByCode: (code: string) => Promise<{ id: string } | undefined>
  label: string
}) => {
  const existing = await options.findByCode(options.code)

  if (existing && existing.id !== options.currentId) {
    throw new ReferenceConflictError(`${options.label} с кодом "${options.code}" уже существует`)
  }
}

export class ReferenceConflictError extends Error {}

export class ReferenceInUseError extends Error {}

export const createReferenceLibrary = (options: { queries: Queries; audit: AuditLibrary }) => {
  const listOrganizationTypes = async () =>
    (await options.queries.references.listOrganizationTypes()).map((item) => ({
      id: item.id,
      code: item.code,
      name: item.name,
    }))

  const getOrganizationTypeById = async (id: string) =>
    mapOrganizationType(await options.queries.references.findOrganizationTypeById(id))

  const createOrganizationType = async (
    payload: CreateOrganizationTypeDto,
    actorUserId?: string | null,
  ) => {
    const code = normalizeCode(payload.code)

    await ensureUniqueCode({
      code,
      label: 'Тип организации',
      findByCode: options.queries.references.findOrganizationTypeByCode,
    })

    const created = await options.queries.references.createOrganizationType({
      id: randomUUID(),
      code,
      name: normalizeName(payload.name),
    })

    const result = requireReferenceResult(
      await getOrganizationTypeById(created.id),
      'Organization type',
    )

    await options.audit.log({
      userId: actorUserId,
      entityType: 'organization_type',
      entityId: created.id,
      action: 'create',
      after: result,
    })

    return result
  }

  const updateOrganizationType = async (
    id: string,
    payload: UpdateOrganizationTypeDto,
    actorUserId?: string | null,
  ) => {
    const before = await options.queries.references.findOrganizationTypeById(id)

    if (!before) {
      return null
    }

    const nextCode = payload.code ? normalizeCode(payload.code) : undefined

    if (nextCode) {
      await ensureUniqueCode({
        code: nextCode,
        currentId: id,
        label: 'Тип организации',
        findByCode: options.queries.references.findOrganizationTypeByCode,
      })
    }

    await options.queries.references.updateOrganizationType(id, {
      code: nextCode,
      name: payload.name ? normalizeName(payload.name) : undefined,
    })

    const after = requireReferenceResult(
      await getOrganizationTypeById(id),
      'Organization type',
    )

    await options.audit.log({
      userId: actorUserId,
      entityType: 'organization_type',
      entityId: id,
      action: 'update',
      before: mapOrganizationType(before),
      after,
    })

    return after
  }

  const deleteOrganizationType = async (id: string, actorUserId?: string | null) => {
    const before = await options.queries.references.findOrganizationTypeById(id)

    if (!before) {
      return false
    }

    const organizationsCount = await options.queries.references.countOrganizationsByType(id)

    if (organizationsCount > 0) {
      throw new ReferenceInUseError(
        `Тип организации используется в ${organizationsCount} ${organizationsCount === 1 ? 'организации' : 'организациях'}`,
      )
    }

    await options.queries.references.deleteOrganizationType(id)

    await options.audit.log({
      userId: actorUserId,
      entityType: 'organization_type',
      entityId: id,
      action: 'delete',
      before: mapOrganizationType(before),
    })

    return true
  }

  const listPositions = async () =>
    (await options.queries.references.listPositions()).map((item) => ({
      id: item.id,
      code: item.code,
      name: item.name,
      isPedagogical: item.isPedagogical,
    }))

  const getPositionById = async (id: string) =>
    mapPosition(await options.queries.references.findPositionById(id))

  const createPosition = async (payload: CreatePositionDto, actorUserId?: string | null) => {
    const code = normalizeCode(payload.code)

    await ensureUniqueCode({
      code,
      label: 'Должность',
      findByCode: options.queries.references.findPositionByCode,
    })

    const created = await options.queries.references.createPosition({
      id: randomUUID(),
      code,
      name: normalizeName(payload.name),
      is_pedagogical: payload.isPedagogical ?? false,
    })

    const result = requireReferenceResult(
      await getPositionById(created.id),
      'Position',
    )

    await options.audit.log({
      userId: actorUserId,
      entityType: 'position',
      entityId: created.id,
      action: 'create',
      after: result,
    })

    return result
  }

  const updatePosition = async (
    id: string,
    payload: UpdatePositionDto,
    actorUserId?: string | null,
  ) => {
    const before = await options.queries.references.findPositionById(id)

    if (!before) {
      return null
    }

    const nextCode = payload.code ? normalizeCode(payload.code) : undefined

    if (nextCode) {
      await ensureUniqueCode({
        code: nextCode,
        currentId: id,
        label: 'Должность',
        findByCode: options.queries.references.findPositionByCode,
      })
    }

    await options.queries.references.updatePosition(id, {
      code: nextCode,
      name: payload.name ? normalizeName(payload.name) : undefined,
      is_pedagogical: payload.isPedagogical,
    })

    const after = requireReferenceResult(
      await getPositionById(id),
      'Position',
    )

    await options.audit.log({
      userId: actorUserId,
      entityType: 'position',
      entityId: id,
      action: 'update',
      before: mapPosition(before),
      after,
    })

    return after
  }

  const deletePosition = async (id: string, actorUserId?: string | null) => {
    const before = await options.queries.references.findPositionById(id)

    if (!before) {
      return false
    }

    const [employeesCount, staffingUnitsCount] = await Promise.all([
      options.queries.references.countEmployeesByPosition(id),
      options.queries.references.countStaffingUnitsByPosition(id),
    ])

    if (employeesCount > 0 || staffingUnitsCount > 0) {
      throw new ReferenceInUseError(
        `Должность используется в данных сотрудников (${employeesCount}) или штатных единиц (${staffingUnitsCount})`,
      )
    }

    await options.queries.references.deletePosition(id)

    await options.audit.log({
      userId: actorUserId,
      entityType: 'position',
      entityId: id,
      action: 'delete',
      before: mapPosition(before),
    })

    return true
  }

  const listSpecialties = async () =>
    (await options.queries.references.listSpecialties()).map((item) => ({
      id: item.id,
      code: item.code,
      name: item.name,
    }))

  const getSpecialtyById = async (id: string) =>
    mapSpecialty(await options.queries.references.findSpecialtyById(id))

  const createSpecialty = async (payload: CreateSpecialtyDto, actorUserId?: string | null) => {
    const code = normalizeCode(payload.code)

    await ensureUniqueCode({
      code,
      label: 'Специальность',
      findByCode: options.queries.references.findSpecialtyByCode,
    })

    const created = await options.queries.references.createSpecialty({
      id: randomUUID(),
      code,
      name: normalizeName(payload.name),
    })

    const result = requireReferenceResult(
      await getSpecialtyById(created.id),
      'Specialty',
    )

    await options.audit.log({
      userId: actorUserId,
      entityType: 'specialty',
      entityId: created.id,
      action: 'create',
      after: result,
    })

    return result
  }

  const updateSpecialty = async (
    id: string,
    payload: UpdateSpecialtyDto,
    actorUserId?: string | null,
  ) => {
    const before = await options.queries.references.findSpecialtyById(id)

    if (!before) {
      return null
    }

    const nextCode = payload.code ? normalizeCode(payload.code) : undefined

    if (nextCode) {
      await ensureUniqueCode({
        code: nextCode,
        currentId: id,
        label: 'Специальность',
        findByCode: options.queries.references.findSpecialtyByCode,
      })
    }

    await options.queries.references.updateSpecialty(id, {
      code: nextCode,
      name: payload.name ? normalizeName(payload.name) : undefined,
    })

    const after = requireReferenceResult(
      await getSpecialtyById(id),
      'Specialty',
    )

    await options.audit.log({
      userId: actorUserId,
      entityType: 'specialty',
      entityId: id,
      action: 'update',
      before: mapSpecialty(before),
      after,
    })

    return after
  }

  const deleteSpecialty = async (id: string, actorUserId?: string | null) => {
    const before = await options.queries.references.findSpecialtyById(id)

    if (!before) {
      return false
    }

    const employeesCount = await options.queries.references.countEmployeesBySpecialty(id)

    if (employeesCount > 0) {
      throw new ReferenceInUseError(
        `Специальность используется в данных сотрудников (${employeesCount})`,
      )
    }

    await options.queries.references.deleteSpecialty(id)

    await options.audit.log({
      userId: actorUserId,
      entityType: 'specialty',
      entityId: id,
      action: 'delete',
      before: mapSpecialty(before),
    })

    return true
  }

  const listQualificationCategories = async () =>
    (await options.queries.references.listQualificationCategories()).map((item) => ({
      id: item.id,
      code: item.code,
      name: item.name,
    }))

  const getQualificationCategoryById = async (id: string) =>
    mapQualificationCategory(await options.queries.references.findQualificationCategoryById(id))

  const createQualificationCategory = async (
    payload: CreateQualificationCategoryDto,
    actorUserId?: string | null,
  ) => {
    const code = normalizeCode(payload.code)

    await ensureUniqueCode({
      code,
      label: 'Квалификационная категория',
      findByCode: options.queries.references.findQualificationCategoryByCode,
    })

    const created = await options.queries.references.createQualificationCategory({
      id: randomUUID(),
      code,
      name: normalizeName(payload.name),
    })

    const result = requireReferenceResult(
      await getQualificationCategoryById(created.id),
      'Qualification category',
    )

    await options.audit.log({
      userId: actorUserId,
      entityType: 'qualification_category',
      entityId: created.id,
      action: 'create',
      after: result,
    })

    return result
  }

  const updateQualificationCategory = async (
    id: string,
    payload: UpdateQualificationCategoryDto,
    actorUserId?: string | null,
  ) => {
    const before = await options.queries.references.findQualificationCategoryById(id)

    if (!before) {
      return null
    }

    const nextCode = payload.code ? normalizeCode(payload.code) : undefined

    if (nextCode) {
      await ensureUniqueCode({
        code: nextCode,
        currentId: id,
        label: 'Квалификационная категория',
        findByCode: options.queries.references.findQualificationCategoryByCode,
      })
    }

    await options.queries.references.updateQualificationCategory(id, {
      code: nextCode,
      name: payload.name ? normalizeName(payload.name) : undefined,
    })

    const after = requireReferenceResult(
      await getQualificationCategoryById(id),
      'Qualification category',
    )

    await options.audit.log({
      userId: actorUserId,
      entityType: 'qualification_category',
      entityId: id,
      action: 'update',
      before: mapQualificationCategory(before),
      after,
    })

    return after
  }

  const deleteQualificationCategory = async (id: string, actorUserId?: string | null) => {
    const before = await options.queries.references.findQualificationCategoryById(id)

    if (!before) {
      return false
    }

    const attestationsCount = await options.queries.references.countAttestationsByCategoryCode(before.code)

    if (attestationsCount > 0) {
      throw new ReferenceInUseError(
        `Квалификационная категория используется в аттестациях (${attestationsCount})`,
      )
    }

    await options.queries.references.deleteQualificationCategory(id)

    await options.audit.log({
      userId: actorUserId,
      entityType: 'qualification_category',
      entityId: id,
      action: 'delete',
      before: mapQualificationCategory(before),
    })

    return true
  }

  const listEducationTypes = async () =>
    (await options.queries.references.listEducationTypes()).map((item) => ({
      id: item.id,
      code: item.code,
      name: item.name,
    }))

  const getEducationTypeById = async (id: string) =>
    mapEducationType(await options.queries.references.findEducationTypeById(id))

  const createEducationType = async (payload: CreateEducationTypeDto, actorUserId?: string | null) => {
    const code = normalizeCode(payload.code)

    await ensureUniqueCode({
      code,
      label: 'Тип образования',
      findByCode: options.queries.references.findEducationTypeByCode,
    })

    const created = await options.queries.references.createEducationType({
      id: randomUUID(),
      code,
      name: normalizeName(payload.name),
    })

    const result = requireReferenceResult(
      await getEducationTypeById(created.id),
      'Education type',
    )

    await options.audit.log({
      userId: actorUserId,
      entityType: 'education_type',
      entityId: created.id,
      action: 'create',
      after: result,
    })

    return result
  }

  const updateEducationType = async (
    id: string,
    payload: UpdateEducationTypeDto,
    actorUserId?: string | null,
  ) => {
    const before = await options.queries.references.findEducationTypeById(id)

    if (!before) {
      return null
    }

    const nextCode = payload.code ? normalizeCode(payload.code) : undefined

    if (nextCode) {
      await ensureUniqueCode({
        code: nextCode,
        currentId: id,
        label: 'Тип образования',
        findByCode: options.queries.references.findEducationTypeByCode,
      })
    }

    await options.queries.references.updateEducationType(id, {
      code: nextCode,
      name: payload.name ? normalizeName(payload.name) : undefined,
    })

    const after = requireReferenceResult(
      await getEducationTypeById(id),
      'Education type',
    )

    await options.audit.log({
      userId: actorUserId,
      entityType: 'education_type',
      entityId: id,
      action: 'update',
      before: mapEducationType(before),
      after,
    })

    return after
  }

  const deleteEducationType = async (id: string, actorUserId?: string | null) => {
    const before = await options.queries.references.findEducationTypeById(id)

    if (!before) {
      return false
    }

    const educationRecordsCount = await options.queries.references.countEmployeeEducationsByTypeCode(before.code)

    if (educationRecordsCount > 0) {
      throw new ReferenceInUseError(
        `Тип образования используется в записях об образовании (${educationRecordsCount})`,
      )
    }

    await options.queries.references.deleteEducationType(id)

    await options.audit.log({
      userId: actorUserId,
      entityType: 'education_type',
      entityId: id,
      action: 'delete',
      before: mapEducationType(before),
    })

    return true
  }

  const listRiskRules = async () =>
    (await options.queries.references.listRiskRules()).map((item) => ({
      id: item.id,
      code: item.code,
      name: item.name,
      description: item.description,
      metricCode: item.metricCode,
      operator: item.operator,
      threshold: item.threshold,
      severity: item.severity,
      isActive: item.isActive,
    }))

  const getRiskRuleById = async (id: string) =>
    mapRiskRule(await options.queries.references.findRiskRuleById(id))

  const createRiskRule = async (payload: CreateRiskRuleDto, actorUserId?: string | null) => {
    const code = normalizeCode(payload.code)

    await ensureUniqueCode({
      code,
      label: 'Правило риска',
      findByCode: options.queries.references.findRiskRuleByCode,
    })

    const created = await options.queries.references.createRiskRule({
      id: randomUUID(),
      code,
      name: normalizeName(payload.name),
      description: payload.description?.trim() || null,
      metric_code: payload.metricCode,
      operator: payload.operator,
      threshold: payload.threshold,
      severity: payload.severity,
      is_active: payload.isActive ?? true,
    })

    const result = requireReferenceResult(
      await getRiskRuleById(created.id),
      'Risk rule',
    )

    await options.audit.log({
      userId: actorUserId,
      entityType: 'risk_rule',
      entityId: created.id,
      action: 'create',
      after: result,
    })

    return result
  }

  const updateRiskRule = async (
    id: string,
    payload: UpdateRiskRuleDto,
    actorUserId?: string | null,
  ) => {
    const before = await options.queries.references.findRiskRuleById(id)

    if (!before) {
      return null
    }

    const nextCode = payload.code ? normalizeCode(payload.code) : undefined

    if (nextCode) {
      await ensureUniqueCode({
        code: nextCode,
        currentId: id,
        label: 'Правило риска',
        findByCode: options.queries.references.findRiskRuleByCode,
      })
    }

    await options.queries.references.updateRiskRule(id, {
      code: nextCode,
      name: payload.name ? normalizeName(payload.name) : undefined,
      description: payload.description === undefined ? undefined : payload.description?.trim() || null,
      metric_code: payload.metricCode,
      operator: payload.operator,
      threshold: payload.threshold,
      severity: payload.severity,
      is_active: payload.isActive,
    })

    const after = requireReferenceResult(
      await getRiskRuleById(id),
      'Risk rule',
    )

    await options.audit.log({
      userId: actorUserId,
      entityType: 'risk_rule',
      entityId: id,
      action: 'update',
      before: mapRiskRule(before),
      after,
    })

    return after
  }

  const deleteRiskRule = async (id: string, actorUserId?: string | null) => {
    const before = await options.queries.references.findRiskRuleById(id)

    if (!before) {
      return false
    }

    await options.queries.references.deleteRiskRule(id)

    await options.audit.log({
      userId: actorUserId,
      entityType: 'risk_rule',
      entityId: id,
      action: 'delete',
      before: mapRiskRule(before),
    })

    return true
  }

  return {
    listOrganizationTypes,
    createOrganizationType,
    updateOrganizationType,
    deleteOrganizationType,
    listPositions,
    createPosition,
    updatePosition,
    deletePosition,
    listSpecialties,
    createSpecialty,
    updateSpecialty,
    deleteSpecialty,
    listQualificationCategories,
    createQualificationCategory,
    updateQualificationCategory,
    deleteQualificationCategory,
    listEducationTypes,
    createEducationType,
    updateEducationType,
    deleteEducationType,
    listRiskRules,
    createRiskRule,
    updateRiskRule,
    deleteRiskRule,
  }
}
