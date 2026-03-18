import type { DB, NewStaffingUnitRow, StaffingUnitPatch } from '../db/index.js'

export const createStaffingQueries = (db: DB) => {
  const listByOrganization = (organizationId: string, reportingPeriodId?: string) => {
    let query = db
      .selectFrom('staffing_units')
      .innerJoin('positions', 'positions.id', 'staffing_units.position_id')
      .select([
        'staffing_units.id as id',
        'staffing_units.organization_id as organizationId',
        'staffing_units.reporting_period_id as reportingPeriodId',
        'staffing_units.position_id as positionId',
        'positions.name as positionName',
        'staffing_units.planned_units as plannedUnits',
        'staffing_units.occupied_units as occupiedUnits',
        'staffing_units.vacancy_units as vacancyUnits',
        'staffing_units.part_time_units as partTimeUnits',
        'staffing_units.created_at as createdAt',
      ])
      .where('staffing_units.organization_id', '=', organizationId)
      .orderBy('positions.name asc')

    if (reportingPeriodId) {
      query = query.where('staffing_units.reporting_period_id', '=', reportingPeriodId)
    }

    return query.execute()
  }

  const findById = (id: string) =>
    db
      .selectFrom('staffing_units')
      .innerJoin('positions', 'positions.id', 'staffing_units.position_id')
      .select([
        'staffing_units.id as id',
        'staffing_units.organization_id as organizationId',
        'staffing_units.reporting_period_id as reportingPeriodId',
        'staffing_units.position_id as positionId',
        'positions.name as positionName',
        'staffing_units.planned_units as plannedUnits',
        'staffing_units.occupied_units as occupiedUnits',
        'staffing_units.vacancy_units as vacancyUnits',
        'staffing_units.part_time_units as partTimeUnits',
        'staffing_units.created_at as createdAt',
      ])
      .where('staffing_units.id', '=', id)
      .executeTakeFirst()

  const create = (payload: NewStaffingUnitRow) =>
    db
      .insertInto('staffing_units')
      .values(payload)
      .returningAll()
      .executeTakeFirstOrThrow()

  const update = (id: string, payload: StaffingUnitPatch) =>
    db
      .updateTable('staffing_units')
      .set(payload)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  const remove = (id: string) =>
    db
      .deleteFrom('staffing_units')
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  return {
    listByOrganization,
    findById,
    create,
    update,
    remove,
  }
}
