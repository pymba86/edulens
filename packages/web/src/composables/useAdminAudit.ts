import { ref } from 'vue'

import type { AuditLogDto } from '@edulens/shared'

import { auditApi } from '@/api/audit'

export const useAdminAudit = () => {
  const auditLogs = ref<AuditLogDto[]>([])
  const isLoading = ref(false)

  const loadAuditLogs = async (entityType: string, entityId: string) => {
    isLoading.value = true

    try {
      auditLogs.value = await auditApi.listByEntity(entityType, entityId)
    } finally {
      isLoading.value = false
    }
  }

  return {
    auditLogs,
    isLoading,
    loadAuditLogs,
  }
}
