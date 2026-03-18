import type { DB, NewAuditLogRow } from '../db/index.js'

export const createAuditQueries = (db: DB) => {
  const create = (payload: NewAuditLogRow) =>
    db
      .insertInto('audit_logs')
      .values(payload)
      .returningAll()
      .executeTakeFirstOrThrow()

  const listByEntity = (entityType: string, entityId: string) =>
    db
      .selectFrom('audit_logs')
      .leftJoin('users', 'users.id', 'audit_logs.user_id')
      .select([
        'audit_logs.id as id',
        'audit_logs.user_id as userId',
        'users.full_name as userName',
        'audit_logs.entity_type as entityType',
        'audit_logs.entity_id as entityId',
        'audit_logs.action as action',
        'audit_logs.before_json as before',
        'audit_logs.after_json as after',
        'audit_logs.created_at as createdAt',
      ])
      .where('audit_logs.entity_type', '=', entityType)
      .where('audit_logs.entity_id', '=', entityId)
      .orderBy('audit_logs.created_at desc')
      .execute()

  return {
    create,
    listByEntity,
  }
}
