import type { DB, EmployeePatch, NewEmployeeRow } from '../db/index.js'

export const createEmployeeQueries = (db: DB) => {
  const baseEmployeeQuery = () =>
    db
      .selectFrom('employees')
      .innerJoin('positions', 'positions.id', 'employees.position_id')
      .leftJoin('specialties', 'specialties.id', 'employees.specialty_id')
      .select([
        'employees.id as id',
        'employees.organization_id as organizationId',
        'employees.first_name as firstName',
        'employees.last_name as lastName',
        'employees.middle_name as middleName',
        'employees.birth_date as birthDate',
        'employees.employment_date as employmentDate',
        'employees.dismissal_date as dismissalDate',
        'employees.position_id as positionId',
        'employees.specialty_id as specialtyId',
        'employees.rate as rate',
        'employees.workload_hours as workloadHours',
        'employees.is_part_time as isPartTime',
        'employees.created_at as createdAt',
        'employees.updated_at as updatedAt',
        'positions.name as positionName',
        'specialties.name as specialtyName',
      ])

  const list = () =>
    baseEmployeeQuery()
      .orderBy('employees.last_name asc')
      .orderBy('employees.first_name asc')
      .execute()

  const findByOrganization = (organizationId: string) =>
    baseEmployeeQuery()
      .where('employees.organization_id', '=', organizationId)
      .orderBy('employees.last_name asc')
      .orderBy('employees.first_name asc')
      .execute()

  const findById = (id: string) =>
    baseEmployeeQuery()
      .where('employees.id', '=', id)
      .executeTakeFirst()

  const create = (payload: NewEmployeeRow) =>
    db
      .insertInto('employees')
      .values(payload)
      .returningAll()
      .executeTakeFirstOrThrow()

  const update = (id: string, payload: EmployeePatch) =>
    db
      .updateTable('employees')
      .set(payload)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  return {
    list,
    findByOrganization,
    findById,
    create,
    update,
  }
}
