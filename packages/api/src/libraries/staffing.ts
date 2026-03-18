import { randomUUID } from 'node:crypto'

import type {
  CreateStaffingUnitDto,
  StaffingUnitDto,
  UpdateStaffingUnitDto,
} from '@edulens/shared'

import type { Queries } from '../deps.js'
import type { AuditLibrary } from './audit.js'

type StaffingItem = Awaited<ReturnType<Queries['staffing']['findById']>>

const mapStaffing = (item: StaffingItem): StaffingUnitDto | null => {
  if (!item) {
    return null
  }

  return {
    id: item.id,
    organizationId: item.organizationId,
    reportingPeriodId: item.reportingPeriodId,
    positionId: item.positionId,
    positionName: item.positionName,
    plannedUnits: Number(item.plannedUnits),
    occupiedUnits: Number(item.occupiedUnits),
    vacancyUnits: Number(item.vacancyUnits),
    partTimeUnits: Number(item.partTimeUnits),
    createdAt: item.createdAt.toISOString(),
  }
}

export const createStaffingLibrary = (options: {
  queries: Queries
  audit: AuditLibrary
}) => {
  const getStaffingUnitById = async (id: string) =>
    mapStaffing(await options.queries.staffing.findById(id))

  const listByOrganization = async (organizationId: string, reportingPeriodId?: string) =>
    (await options.queries.staffing.listByOrganization(organizationId, reportingPeriodId)).map((item) => mapStaffing(item)!)

  const createStaffingUnit = async (
    payload: CreateStaffingUnitDto,
    actorUserId?: string | null,
  ) => {
    const created = await options.queries.staffing.create({
      id: randomUUID(),
      organization_id: payload.organizationId,
      reporting_period_id: payload.reportingPeriodId,
      position_id: payload.positionId,
      planned_units: payload.plannedUnits,
      occupied_units: payload.occupiedUnits,
      vacancy_units: payload.vacancyUnits,
      part_time_units: payload.partTimeUnits,
      created_at: new Date(),
    })

    await options.audit.log({
      userId: actorUserId,
      entityType: 'staffing_unit',
      entityId: created.id,
      action: 'create',
      after: created,
    })

    return mapStaffing(await options.queries.staffing.findById(created.id))
  }

  const updateStaffingUnit = async (
    id: string,
    payload: UpdateStaffingUnitDto,
    actorUserId?: string | null,
  ) => {
    const before = await options.queries.staffing.findById(id)

    if (!before) {
      return null
    }

    await options.queries.staffing.update(id, {
      organization_id: payload.organizationId,
      reporting_period_id: payload.reportingPeriodId,
      position_id: payload.positionId,
      planned_units: payload.plannedUnits,
      occupied_units: payload.occupiedUnits,
      vacancy_units: payload.vacancyUnits,
      part_time_units: payload.partTimeUnits,
    })

    const after = await options.queries.staffing.findById(id)

    await options.audit.log({
      userId: actorUserId,
      entityType: 'staffing_unit',
      entityId: id,
      action: 'update',
      before,
      after,
    })

    return mapStaffing(after)
  }

  const deleteStaffingUnit = async (id: string, actorUserId?: string | null) => {
    const before = await options.queries.staffing.findById(id)

    if (!before) {
      return null
    }

    await options.queries.staffing.remove(id)

    await options.audit.log({
      userId: actorUserId,
      entityType: 'staffing_unit',
      entityId: id,
      action: 'delete',
      before,
    })

    return mapStaffing(before)
  }

  return {
    getStaffingUnitById,
    listByOrganization,
    createStaffingUnit,
    updateStaffingUnit,
    deleteStaffingUnit,
  }
}
