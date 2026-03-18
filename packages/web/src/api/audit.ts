import type { AuditLogDto } from '@edulens/shared'

import { httpClient } from './http'

export const createAuditApi = () => {
  const listByEntity = (entityType: string, entityId: string) =>
    httpClient.get<AuditLogDto[]>(
      `/audit?entityType=${encodeURIComponent(entityType)}&entityId=${encodeURIComponent(entityId)}`,
    )

  return {
    listByEntity,
  }
}

export const auditApi = createAuditApi()
