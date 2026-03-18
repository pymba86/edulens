import { sql } from 'kysely'

import type {
  DB,
  NewOrganizationTypeRow,
  NewPositionRow,
  NewSpecialtyRow,
  OrganizationTypePatch,
  PositionPatch,
  SpecialtyPatch,
} from '../db/index.js'

export const createReferenceQueries = (db: DB) => {
  const listOrganizationTypes = () =>
    db
      .selectFrom('organization_types')
      .select([
        'id as id',
        'code as code',
        'name as name',
      ])
      .orderBy('name asc')
      .execute()

  const findOrganizationTypeById = (id: string) =>
    db
      .selectFrom('organization_types')
      .select([
        'id as id',
        'code as code',
        'name as name',
      ])
      .where('id', '=', id)
      .executeTakeFirst()

  const findOrganizationTypeByCode = (code: string) =>
    db
      .selectFrom('organization_types')
      .select([
        'id as id',
        'code as code',
        'name as name',
      ])
      .where('code', '=', code)
      .executeTakeFirst()

  const createOrganizationType = (payload: NewOrganizationTypeRow) =>
    db
      .insertInto('organization_types')
      .values(payload)
      .returningAll()
      .executeTakeFirstOrThrow()

  const updateOrganizationType = (id: string, payload: OrganizationTypePatch) =>
    db
      .updateTable('organization_types')
      .set(payload)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  const deleteOrganizationType = (id: string) =>
    db
      .deleteFrom('organization_types')
      .where('id', '=', id)
      .executeTakeFirst()

  const countOrganizationsByType = async (organizationTypeId: string) => {
    const result = await db
      .selectFrom('organizations')
      .select(sql<number>`count(*)`.as('count'))
      .where('organization_type_id', '=', organizationTypeId)
      .executeTakeFirstOrThrow()

    return Number(result.count)
  }

  const listPositions = () =>
    db
      .selectFrom('positions')
      .select([
        'id as id',
        'code as code',
        'name as name',
        'is_pedagogical as isPedagogical',
      ])
      .orderBy('name asc')
      .execute()

  const findPositionById = (id: string) =>
    db
      .selectFrom('positions')
      .select([
        'id as id',
        'code as code',
        'name as name',
        'is_pedagogical as isPedagogical',
      ])
      .where('id', '=', id)
      .executeTakeFirst()

  const findPositionByCode = (code: string) =>
    db
      .selectFrom('positions')
      .select([
        'id as id',
        'code as code',
        'name as name',
        'is_pedagogical as isPedagogical',
      ])
      .where('code', '=', code)
      .executeTakeFirst()

  const createPosition = (payload: NewPositionRow) =>
    db
      .insertInto('positions')
      .values(payload)
      .returningAll()
      .executeTakeFirstOrThrow()

  const updatePosition = (id: string, payload: PositionPatch) =>
    db
      .updateTable('positions')
      .set(payload)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  const deletePosition = (id: string) =>
    db
      .deleteFrom('positions')
      .where('id', '=', id)
      .executeTakeFirst()

  const countEmployeesByPosition = async (positionId: string) => {
    const result = await db
      .selectFrom('employees')
      .select(sql<number>`count(*)`.as('count'))
      .where('position_id', '=', positionId)
      .executeTakeFirstOrThrow()

    return Number(result.count)
  }

  const countStaffingUnitsByPosition = async (positionId: string) => {
    const result = await db
      .selectFrom('staffing_units')
      .select(sql<number>`count(*)`.as('count'))
      .where('position_id', '=', positionId)
      .executeTakeFirstOrThrow()

    return Number(result.count)
  }

  const listSpecialties = () =>
    db
      .selectFrom('specialties')
      .select([
        'id as id',
        'code as code',
        'name as name',
      ])
      .orderBy('name asc')
      .execute()

  const findSpecialtyById = (id: string) =>
    db
      .selectFrom('specialties')
      .select([
        'id as id',
        'code as code',
        'name as name',
      ])
      .where('id', '=', id)
      .executeTakeFirst()

  const findSpecialtyByCode = (code: string) =>
    db
      .selectFrom('specialties')
      .select([
        'id as id',
        'code as code',
        'name as name',
      ])
      .where('code', '=', code)
      .executeTakeFirst()

  const createSpecialty = (payload: NewSpecialtyRow) =>
    db
      .insertInto('specialties')
      .values(payload)
      .returningAll()
      .executeTakeFirstOrThrow()

  const updateSpecialty = (id: string, payload: SpecialtyPatch) =>
    db
      .updateTable('specialties')
      .set(payload)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  const deleteSpecialty = (id: string) =>
    db
      .deleteFrom('specialties')
      .where('id', '=', id)
      .executeTakeFirst()

  const countEmployeesBySpecialty = async (specialtyId: string) => {
    const result = await db
      .selectFrom('employees')
      .select(sql<number>`count(*)`.as('count'))
      .where('specialty_id', '=', specialtyId)
      .executeTakeFirstOrThrow()

    return Number(result.count)
  }

  return {
    listOrganizationTypes,
    findOrganizationTypeById,
    findOrganizationTypeByCode,
    createOrganizationType,
    updateOrganizationType,
    deleteOrganizationType,
    countOrganizationsByType,
    listPositions,
    findPositionById,
    findPositionByCode,
    createPosition,
    updatePosition,
    deletePosition,
    countEmployeesByPosition,
    countStaffingUnitsByPosition,
    listSpecialties,
    findSpecialtyById,
    findSpecialtyByCode,
    createSpecialty,
    updateSpecialty,
    deleteSpecialty,
    countEmployeesBySpecialty,
  }
}
