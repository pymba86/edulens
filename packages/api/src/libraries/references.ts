import { randomUUID } from 'node:crypto'

import type {
  CreateOrganizationTypeDto,
  CreatePositionDto,
  CreateSpecialtyDto,
  OrganizationTypeReferenceDto,
  PositionReferenceDto,
  SpecialtyReferenceDto,
  UpdateOrganizationTypeDto,
  UpdatePositionDto,
  UpdateSpecialtyDto,
} from '@edulens/shared'

import type { Queries } from '../deps.js'
import type { AuditLibrary } from './audit.js'

type OrganizationTypeItem = Awaited<ReturnType<Queries['references']['findOrganizationTypeById']>>
type PositionItem = Awaited<ReturnType<Queries['references']['findPositionById']>>
type SpecialtyItem = Awaited<ReturnType<Queries['references']['findSpecialtyById']>>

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
  }
}
