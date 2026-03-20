import type { AuditLogDto } from '@edulens/shared'

import { httpClient } from './http'

const createAuditApi = (basePath: string) => {
  const listByEntity = (entityType: string, entityId: string) =>
    httpClient.get<AuditLogDto[]>(
      `${basePath}?entityType=${encodeURIComponent(entityType)}&entityId=${encodeURIComponent(entityId)}`,
    )

  return {
    listByEntity,
  }
}

export const auditApi = createAuditApi('/audit')
export const organizationAuditApi = createAuditApi('/org/audit')
