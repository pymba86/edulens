import { ref } from 'vue'

import type { AuditLogDto } from '@edulens/shared'

import { organizationAuditApi } from '@/api/audit'

export const useAudit = () => {
  const auditLogs = ref<AuditLogDto[]>([])
  const isLoading = ref(false)

  const loadAuditLogs = async (entityType: string, entityId: string) => {
    isLoading.value = true

    try {
      auditLogs.value = await organizationAuditApi.listByEntity(entityType, entityId)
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
