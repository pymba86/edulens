import type {
  DB,
  EmployeeAttestationPatch,
  EmployeeTrainingPatch,
  NewEmployeeAttestationRow,
  NewEmployeeTrainingRow,
} from '../db/index.js'

export const createEmployeeRecordQueries = (db: DB) => {
  const listAttestations = (employeeId: string) =>
    db
      .selectFrom('employee_attestations')
      .select([
        'id as id',
        'employee_id as employeeId',
        'category_code as categoryCode',
        'attested_at as attestedAt',
        'next_attestation_at as nextAttestationAt',
        'status as status',
        'document_name as documentName',
        'created_at as createdAt',
      ])
      .where('employee_id', '=', employeeId)
      .orderBy('attested_at desc')
      .execute()

  const findAttestationById = (id: string) =>
    db
      .selectFrom('employee_attestations')
      .select([
        'id as id',
        'employee_id as employeeId',
        'category_code as categoryCode',
        'attested_at as attestedAt',
        'next_attestation_at as nextAttestationAt',
        'status as status',
        'document_name as documentName',
        'created_at as createdAt',
      ])
      .where('id', '=', id)
      .executeTakeFirst()

  const createAttestation = (payload: NewEmployeeAttestationRow) =>
    db
      .insertInto('employee_attestations')
      .values(payload)
      .returningAll()
      .executeTakeFirstOrThrow()

  const updateAttestation = (id: string, payload: EmployeeAttestationPatch) =>
    db
      .updateTable('employee_attestations')
      .set(payload)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  const deleteAttestation = (id: string) =>
    db
      .deleteFrom('employee_attestations')
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  const listTrainings = (employeeId: string) =>
    db
      .selectFrom('employee_trainings')
      .select([
        'id as id',
        'employee_id as employeeId',
        'program_name as programName',
        'provider_name as providerName',
        'hours as hours',
        'completed_at as completedAt',
        'next_training_at as nextTrainingAt',
        'created_at as createdAt',
      ])
      .where('employee_id', '=', employeeId)
      .orderBy('completed_at desc')
      .execute()

  const findTrainingById = (id: string) =>
    db
      .selectFrom('employee_trainings')
      .select([
        'id as id',
        'employee_id as employeeId',
        'program_name as programName',
        'provider_name as providerName',
        'hours as hours',
        'completed_at as completedAt',
        'next_training_at as nextTrainingAt',
        'created_at as createdAt',
      ])
      .where('id', '=', id)
      .executeTakeFirst()

  const createTraining = (payload: NewEmployeeTrainingRow) =>
    db
      .insertInto('employee_trainings')
      .values(payload)
      .returningAll()
      .executeTakeFirstOrThrow()

  const updateTraining = (id: string, payload: EmployeeTrainingPatch) =>
    db
      .updateTable('employee_trainings')
      .set(payload)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  const deleteTraining = (id: string) =>
    db
      .deleteFrom('employee_trainings')
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  return {
    listAttestations,
    findAttestationById,
    createAttestation,
    updateAttestation,
    deleteAttestation,
    listTrainings,
    findTrainingById,
    createTraining,
    updateTraining,
    deleteTraining,
  }
}
