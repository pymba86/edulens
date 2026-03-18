import { sql } from 'kysely'

import { defaultThresholds } from '../constants/monitoring.js'

import type { DB } from '../db/client.js'

export const createMonitoringQueries = (db: DB) => {
  const getEmployeeStatsByOrganization = () =>
    db
      .selectFrom('employees as employees')
      .innerJoin('positions as positions', 'positions.id', 'employees.position_id')
      .select([
        'employees.organization_id as organizationId',
        sql<number>`count(*)`.as('totalEmployees'),
        sql<number>`sum(case when positions.is_pedagogical then 1 else 0 end)`.as('pedagogicalEmployees'),
        sql<number>`
          sum(
            case
              when positions.is_pedagogical
                and employees.birth_date is not null
                and date_part('year', age(current_date, employees.birth_date)) < ${defaultThresholds.youngTeacherAgeUpperBound}
              then 1
              else 0
            end
          )
        `.as('youngTeachers'),
        sql<number>`
          sum(
            case
              when positions.is_pedagogical
                and employees.birth_date is not null
                and date_part('year', age(current_date, employees.birth_date)) >= ${defaultThresholds.seniorTeacherAgeLowerBound}
              then 1
              else 0
            end
          )
        `.as('seniorTeachers'),
      ])
      .where('employees.dismissal_date', 'is', null)
      .groupBy('employees.organization_id')
      .execute()

  const getStaffingStatsByOrganization = (reportingPeriodId?: string) => {
    let query = db
      .selectFrom('staffing_units as staffing_units')
      .select([
        'staffing_units.organization_id as organizationId',
        sql<number>`cast(coalesce(sum(staffing_units.planned_units), 0) as double precision)`.as('plannedUnits'),
        sql<number>`cast(coalesce(sum(staffing_units.occupied_units), 0) as double precision)`.as('occupiedUnits'),
        sql<number>`cast(coalesce(sum(staffing_units.vacancy_units), 0) as double precision)`.as('vacancyUnits'),
      ])
      .groupBy('staffing_units.organization_id')

    if (reportingPeriodId) {
      query = query.where('staffing_units.reporting_period_id', '=', reportingPeriodId)
    }

    return query.execute()
  }

  const getOverdueAttestationStatsByOrganization = () =>
    db
      .selectFrom('employee_attestations as employee_attestations')
      .innerJoin('employees as employees', 'employees.id', 'employee_attestations.employee_id')
      .select([
        'employees.organization_id as organizationId',
        sql<number>`count(distinct employee_attestations.employee_id)`.as('overdueAttestations'),
      ])
      .where('employee_attestations.next_attestation_at', 'is not', null)
      .where(sql<boolean>`employee_attestations.next_attestation_at < current_date`)
      .groupBy('employees.organization_id')
      .execute()

  const getOverdueTrainingStatsByOrganization = () =>
    db
      .selectFrom('employee_trainings as employee_trainings')
      .innerJoin('employees as employees', 'employees.id', 'employee_trainings.employee_id')
      .select([
        'employees.organization_id as organizationId',
        sql<number>`count(distinct employee_trainings.employee_id)`.as('overdueTrainings'),
      ])
      .where('employee_trainings.next_training_at', 'is not', null)
      .where(sql<boolean>`employee_trainings.next_training_at < current_date`)
      .groupBy('employees.organization_id')
      .execute()

  const getDynamics = (organizationId?: string) => {
    let query = db
      .selectFrom('reporting_periods as reporting_periods')
      .leftJoin('staffing_units as staffing_units', 'staffing_units.reporting_period_id', 'reporting_periods.id')
      .select([
        'reporting_periods.name as periodLabel',
        sql<number>`
          cast(
            case
              when coalesce(sum(staffing_units.planned_units), 0) = 0 then 0
              else sum(staffing_units.occupied_units) / sum(staffing_units.planned_units) * 100
            end
            as double precision
          )
        `.as('staffingRate'),
        sql<number>`
          cast(
            case
              when coalesce(sum(staffing_units.planned_units), 0) = 0 then 0
              else sum(staffing_units.vacancy_units) / sum(staffing_units.planned_units) * 100
            end
            as double precision
          )
        `.as('vacancyRate'),
        sql<number>`0`.as('overdueAttestations'),
        sql<number>`0`.as('overdueTrainings'),
      ])
      .groupBy('reporting_periods.id')
      .orderBy('reporting_periods.date_from asc')

    if (organizationId) {
      query = query.where('staffing_units.organization_id', '=', organizationId)
    }

    return query.execute()
  }

  return {
    getEmployeeStatsByOrganization,
    getStaffingStatsByOrganization,
    getOverdueAttestationStatsByOrganization,
    getOverdueTrainingStatsByOrganization,
    getDynamics,
  }
}
