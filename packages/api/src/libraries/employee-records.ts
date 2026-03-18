import { randomUUID } from 'node:crypto'

import type {
  CreateEmployeeAttestationDto,
  CreateEmployeeTrainingDto,
  EmployeeAttestationDto,
  EmployeeTrainingDto,
  UpdateEmployeeAttestationDto,
  UpdateEmployeeTrainingDto,
} from '@edulens/shared'

import type { Queries } from '../deps.js'
import type { AuditLibrary } from './audit.js'

type AttestationItem = Awaited<ReturnType<Queries['employeeRecords']['findAttestationById']>>
type TrainingItem = Awaited<ReturnType<Queries['employeeRecords']['findTrainingById']>>

const mapAttestation = (item: AttestationItem): EmployeeAttestationDto | null => {
  if (!item) {
    return null
  }

  return {
    id: item.id,
    employeeId: item.employeeId,
    categoryCode: item.categoryCode,
    attestedAt: item.attestedAt,
    nextAttestationAt: item.nextAttestationAt,
    status: item.status,
    documentName: item.documentName,
    createdAt: item.createdAt.toISOString(),
  }
}

const mapTraining = (item: TrainingItem): EmployeeTrainingDto | null => {
  if (!item) {
    return null
  }

  return {
    id: item.id,
    employeeId: item.employeeId,
    programName: item.programName,
    providerName: item.providerName,
    hours: item.hours,
    completedAt: item.completedAt,
    nextTrainingAt: item.nextTrainingAt,
    createdAt: item.createdAt.toISOString(),
  }
}

export const createEmployeeRecordLibrary = (options: {
  queries: Queries
  audit: AuditLibrary
}) => {
  const listAttestations = async (employeeId: string) =>
    (await options.queries.employeeRecords.listAttestations(employeeId)).map((item) => mapAttestation(item)!)

  const createAttestation = async (
    employeeId: string,
    payload: CreateEmployeeAttestationDto,
    actorUserId?: string | null,
  ) => {
    const created = await options.queries.employeeRecords.createAttestation({
      id: randomUUID(),
      employee_id: employeeId,
      category_code: payload.categoryCode,
      attested_at: payload.attestedAt,
      next_attestation_at: payload.nextAttestationAt ?? null,
      status: payload.status,
      document_name: payload.documentName ?? null,
      created_at: new Date(),
    })

    await options.audit.log({
      userId: actorUserId,
      entityType: 'employee_attestation',
      entityId: created.id,
      action: 'create',
      after: created,
    })

    return mapAttestation(await options.queries.employeeRecords.findAttestationById(created.id))
  }

  const updateAttestation = async (
    id: string,
    payload: UpdateEmployeeAttestationDto,
    actorUserId?: string | null,
  ) => {
    const before = await options.queries.employeeRecords.findAttestationById(id)

    if (!before) {
      return null
    }

    await options.queries.employeeRecords.updateAttestation(id, {
      category_code: payload.categoryCode,
      attested_at: payload.attestedAt,
      next_attestation_at: payload.nextAttestationAt,
      status: payload.status,
      document_name: payload.documentName,
    })

    const after = await options.queries.employeeRecords.findAttestationById(id)

    await options.audit.log({
      userId: actorUserId,
      entityType: 'employee_attestation',
      entityId: id,
      action: 'update',
      before,
      after,
    })

    return mapAttestation(after)
  }

  const deleteAttestation = async (id: string, actorUserId?: string | null) => {
    const before = await options.queries.employeeRecords.findAttestationById(id)

    if (!before) {
      return null
    }

    await options.queries.employeeRecords.deleteAttestation(id)

    await options.audit.log({
      userId: actorUserId,
      entityType: 'employee_attestation',
      entityId: id,
      action: 'delete',
      before,
    })

    return mapAttestation(before)
  }

  const listTrainings = async (employeeId: string) =>
    (await options.queries.employeeRecords.listTrainings(employeeId)).map((item) => mapTraining(item)!)

  const createTraining = async (
    employeeId: string,
    payload: CreateEmployeeTrainingDto,
    actorUserId?: string | null,
  ) => {
    const created = await options.queries.employeeRecords.createTraining({
      id: randomUUID(),
      employee_id: employeeId,
      program_name: payload.programName,
      provider_name: payload.providerName,
      hours: payload.hours,
      completed_at: payload.completedAt,
      next_training_at: payload.nextTrainingAt ?? null,
      created_at: new Date(),
    })

    await options.audit.log({
      userId: actorUserId,
      entityType: 'employee_training',
      entityId: created.id,
      action: 'create',
      after: created,
    })

    return mapTraining(await options.queries.employeeRecords.findTrainingById(created.id))
  }

  const updateTraining = async (
    id: string,
    payload: UpdateEmployeeTrainingDto,
    actorUserId?: string | null,
  ) => {
    const before = await options.queries.employeeRecords.findTrainingById(id)

    if (!before) {
      return null
    }

    await options.queries.employeeRecords.updateTraining(id, {
      program_name: payload.programName,
      provider_name: payload.providerName,
      hours: payload.hours,
      completed_at: payload.completedAt,
      next_training_at: payload.nextTrainingAt,
    })

    const after = await options.queries.employeeRecords.findTrainingById(id)

    await options.audit.log({
      userId: actorUserId,
      entityType: 'employee_training',
      entityId: id,
      action: 'update',
      before,
      after,
    })

    return mapTraining(after)
  }

  const deleteTraining = async (id: string, actorUserId?: string | null) => {
    const before = await options.queries.employeeRecords.findTrainingById(id)

    if (!before) {
      return null
    }

    await options.queries.employeeRecords.deleteTraining(id)

    await options.audit.log({
      userId: actorUserId,
      entityType: 'employee_training',
      entityId: id,
      action: 'delete',
      before,
    })

    return mapTraining(before)
  }

  return {
    listAttestations,
    createAttestation,
    updateAttestation,
    deleteAttestation,
    listTrainings,
    createTraining,
    updateTraining,
    deleteTraining,
  }
}
