import { sql } from 'kysely'

import type {
  DB,
  EducationTypePatch,
  NewOrganizationTypeRow,
  NewPositionRow,
  NewQualificationCategoryRow,
  NewEducationTypeRow,
  NewRiskRuleRow,
  NewSpecialtyRow,
  QualificationCategoryPatch,
  RiskRulePatch,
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

  const listQualificationCategories = () =>
    db
      .selectFrom('qualification_categories')
      .select([
        'id as id',
        'code as code',
        'name as name',
      ])
      .orderBy('name asc')
      .execute()

  const findQualificationCategoryById = (id: string) =>
    db
      .selectFrom('qualification_categories')
      .select([
        'id as id',
        'code as code',
        'name as name',
      ])
      .where('id', '=', id)
      .executeTakeFirst()

  const findQualificationCategoryByCode = (code: string) =>
    db
      .selectFrom('qualification_categories')
      .select([
        'id as id',
        'code as code',
        'name as name',
      ])
      .where('code', '=', code)
      .executeTakeFirst()

  const createQualificationCategory = (payload: NewQualificationCategoryRow) =>
    db
      .insertInto('qualification_categories')
      .values(payload)
      .returningAll()
      .executeTakeFirstOrThrow()

  const updateQualificationCategory = (id: string, payload: QualificationCategoryPatch) =>
    db
      .updateTable('qualification_categories')
      .set(payload)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  const deleteQualificationCategory = (id: string) =>
    db
      .deleteFrom('qualification_categories')
      .where('id', '=', id)
      .executeTakeFirst()

  const countAttestationsByCategoryCode = async (categoryCode: string) => {
    const result = await db
      .selectFrom('employee_attestations')
      .select(sql<number>`count(*)`.as('count'))
      .where('category_code', '=', categoryCode)
      .executeTakeFirstOrThrow()

    return Number(result.count)
  }

  const listEducationTypes = () =>
    db
      .selectFrom('education_types')
      .select([
        'id as id',
        'code as code',
        'name as name',
      ])
      .orderBy('name asc')
      .execute()

  const findEducationTypeById = (id: string) =>
    db
      .selectFrom('education_types')
      .select([
        'id as id',
        'code as code',
        'name as name',
      ])
      .where('id', '=', id)
      .executeTakeFirst()

  const findEducationTypeByCode = (code: string) =>
    db
      .selectFrom('education_types')
      .select([
        'id as id',
        'code as code',
        'name as name',
      ])
      .where('code', '=', code)
      .executeTakeFirst()

  const createEducationType = (payload: NewEducationTypeRow) =>
    db
      .insertInto('education_types')
      .values(payload)
      .returningAll()
      .executeTakeFirstOrThrow()

  const updateEducationType = (id: string, payload: EducationTypePatch) =>
    db
      .updateTable('education_types')
      .set(payload)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  const deleteEducationType = (id: string) =>
    db
      .deleteFrom('education_types')
      .where('id', '=', id)
      .executeTakeFirst()

  const countEmployeeEducationsByTypeCode = async (educationTypeCode: string) => {
    const result = await db
      .selectFrom('employee_educations')
      .select(sql<number>`count(*)`.as('count'))
      .where('education_level', '=', educationTypeCode)
      .executeTakeFirstOrThrow()

    return Number(result.count)
  }

  const listRiskRules = () =>
    db
      .selectFrom('risk_rules')
      .select([
        'id as id',
        'code as code',
        'name as name',
        'description as description',
        'metric_code as metricCode',
        'operator as operator',
        sql<number>`cast(threshold as double precision)`.as('threshold'),
        'severity as severity',
        'is_active as isActive',
      ])
      .orderBy('name asc')
      .execute()

  const findRiskRuleById = (id: string) =>
    db
      .selectFrom('risk_rules')
      .select([
        'id as id',
        'code as code',
        'name as name',
        'description as description',
        'metric_code as metricCode',
        'operator as operator',
        sql<number>`cast(threshold as double precision)`.as('threshold'),
        'severity as severity',
        'is_active as isActive',
      ])
      .where('id', '=', id)
      .executeTakeFirst()

  const findRiskRuleByCode = (code: string) =>
    db
      .selectFrom('risk_rules')
      .select([
        'id as id',
        'code as code',
        'name as name',
        'description as description',
        'metric_code as metricCode',
        'operator as operator',
        sql<number>`cast(threshold as double precision)`.as('threshold'),
        'severity as severity',
        'is_active as isActive',
      ])
      .where('code', '=', code)
      .executeTakeFirst()

  const createRiskRule = (payload: NewRiskRuleRow) =>
    db
      .insertInto('risk_rules')
      .values(payload)
      .returningAll()
      .executeTakeFirstOrThrow()

  const updateRiskRule = (id: string, payload: RiskRulePatch) =>
    db
      .updateTable('risk_rules')
      .set(payload)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  const deleteRiskRule = (id: string) =>
    db
      .deleteFrom('risk_rules')
      .where('id', '=', id)
      .executeTakeFirst()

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
    listQualificationCategories,
    findQualificationCategoryById,
    findQualificationCategoryByCode,
    createQualificationCategory,
    updateQualificationCategory,
    deleteQualificationCategory,
    countAttestationsByCategoryCode,
    listEducationTypes,
    findEducationTypeById,
    findEducationTypeByCode,
    createEducationType,
    updateEducationType,
    deleteEducationType,
    countEmployeeEducationsByTypeCode,
    listRiskRules,
    findRiskRuleById,
    findRiskRuleByCode,
    createRiskRule,
    updateRiskRule,
    deleteRiskRule,
  }
}
