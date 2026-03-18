import { randomUUID } from 'node:crypto'

import type { CreateEmployeeDto, EmployeeDetailsDto, EmployeeListItemDto, UpdateEmployeeDto } from '@edulens/shared'
import { Queries } from "../deps.js";
import type { AuditLibrary } from './audit.js'

type EmployeeListItem = Awaited<ReturnType<Queries['employees']['list']>>[number]
type EmployeeDetails = Awaited<ReturnType<Queries['employees']['findById']>>

const buildFullName = (item: { lastName: string; firstName: string; middleName: string | null }) =>
  [item.lastName, item.firstName, item.middleName].filter(Boolean).join(' ')

const mapEmployeeListItem = (item: EmployeeListItem): EmployeeListItemDto => ({
  id: item.id,
  organizationId: item.organizationId,
  fullName: buildFullName(item),
  positionName: item.positionName,
  rate: Number(item.rate),
  workloadHours: Number(item.workloadHours),
  isPartTime: item.isPartTime,
  birthDate: item.birthDate,
  employmentDate: item.employmentDate,
})

const mapEmployeeDetails = (item: EmployeeDetails): EmployeeDetailsDto | null => {
  if (!item) {
    return null
  }

  return {
    ...mapEmployeeListItem(item),
    firstName: item.firstName,
    lastName: item.lastName,
    middleName: item.middleName,
    positionId: item.positionId,
    specialtyId: item.specialtyId,
    specialtyName: item.specialtyName,
    dismissalDate: item.dismissalDate,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  }
}

export const createEmployeeLibrary = (options: { queries: Queries; audit: AuditLibrary }) => {
  const listEmployees = async () => (await options.queries.employees.list()).map(mapEmployeeListItem)

  const listEmployeesByOrganization = async (organizationId: string) =>
    (await options.queries.employees.findByOrganization(organizationId)).map(mapEmployeeListItem)

  const getEmployeeById = async (id: string) => mapEmployeeDetails(await options.queries.employees.findById(id))

  const createEmployee = async (payload: CreateEmployeeDto, actorUserId?: string | null) => {
    const createdEmployee = await options.queries.employees.create({
      id: randomUUID(),
      organization_id: payload.organizationId,
      first_name: payload.firstName,
      last_name: payload.lastName,
      middle_name: payload.middleName ?? null,
      birth_date: payload.birthDate ?? null,
      employment_date: payload.employmentDate,
      dismissal_date: payload.dismissalDate ?? null,
      position_id: payload.positionId,
      specialty_id: payload.specialtyId ?? null,
      rate: payload.rate,
      workload_hours: payload.workloadHours,
      is_part_time: payload.isPartTime ?? false,
    })

    await options.audit.log({
      userId: actorUserId,
      entityType: 'employee',
      entityId: createdEmployee.id,
      action: 'create',
      after: createdEmployee,
    })

    return getEmployeeById(createdEmployee.id)
  }

  const updateEmployee = async (id: string, payload: UpdateEmployeeDto, actorUserId?: string | null) => {
    const before = await options.queries.employees.findById(id)

    if (!before) {
      return null
    }

    await options.queries.employees.update(id, {
      organization_id: payload.organizationId,
      first_name: payload.firstName,
      last_name: payload.lastName,
      middle_name: payload.middleName ?? undefined,
      birth_date: payload.birthDate ?? undefined,
      employment_date: payload.employmentDate,
      dismissal_date: payload.dismissalDate ?? undefined,
      position_id: payload.positionId,
      specialty_id: payload.specialtyId ?? undefined,
      rate: payload.rate,
      workload_hours: payload.workloadHours,
      is_part_time: payload.isPartTime,
      updated_at: new Date(),
    })

    const after = await options.queries.employees.findById(id)

    await options.audit.log({
      userId: actorUserId,
      entityType: 'employee',
      entityId: id,
      action: 'update',
      before,
      after,
    })

    return getEmployeeById(id)
  }

  return {
    listEmployees,
    listEmployeesByOrganization,
    getEmployeeById,
    createEmployee,
    updateEmployee,
  }
}
