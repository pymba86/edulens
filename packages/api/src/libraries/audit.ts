import type { AuditLogDto } from '@edulens/shared'

import type { Queries } from '../deps.js'

const toAuditPayload = (value: unknown): Record<string, unknown> | null => {
  if (!value || typeof value !== 'object') {
    return null
  }

  return JSON.parse(JSON.stringify(value)) as Record<string, unknown>
}

type AuditListItem = Awaited<ReturnType<Queries['audit']['listByEntity']>>[number]

const mapAuditLog = (item: AuditListItem): AuditLogDto => ({
  id: item.id,
  userId: item.userId,
  userName: item.userName,
  entityType: item.entityType,
  entityId: item.entityId,
  action: item.action,
  before: item.before,
  after: item.after,
  createdAt: item.createdAt.toISOString(),
})

export type AuditLibrary = ReturnType<typeof createAuditLibrary>

export const createAuditLibrary = (options: { queries: Queries }) => {
  const log = async (payload: {
    userId?: string | null
    entityType: string
    entityId: string
    action: string
    before?: unknown
    after?: unknown
  }) => {
    await options.queries.audit.create({
      id: crypto.randomUUID(),
      user_id: payload.userId ?? null,
      entity_type: payload.entityType,
      entity_id: payload.entityId,
      action: payload.action,
      before_json: toAuditPayload(payload.before),
      after_json: toAuditPayload(payload.after),
      created_at: new Date(),
    })
  }

  const listByEntity = async (entityType: string, entityId: string) =>
    (await options.queries.audit.listByEntity(entityType, entityId)).map(mapAuditLog)

  return {
    log,
    listByEntity,
  }
}
