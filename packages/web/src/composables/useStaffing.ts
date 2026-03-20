import { ref } from 'vue'

import type { CreateStaffingUnitDto, StaffingUnitDto, UpdateStaffingUnitDto } from '@edulens/shared'

import { organizationStaffingApi } from '@/api/staffing'

export const useStaffing = () => {
  const staffingUnits = ref<StaffingUnitDto[]>([])
  const isLoading = ref(false)

  const loadStaffing = async (organizationId: string, reportingPeriodId?: string) => {
    isLoading.value = true

    try {
      staffingUnits.value = await organizationStaffingApi.listByOrganization(organizationId, reportingPeriodId)
    } finally {
      isLoading.value = false
    }
  }

  const createStaffing = async (payload: CreateStaffingUnitDto) => {
    const created = await organizationStaffingApi.create(payload)
    staffingUnits.value = [...staffingUnits.value, created]
    return created
  }

  const updateStaffing = async (id: string, payload: UpdateStaffingUnitDto) => {
    const updated = await organizationStaffingApi.update(id, payload)
    staffingUnits.value = staffingUnits.value.map((item) => (item.id === id ? updated : item))
    return updated
  }

  const deleteStaffing = async (id: string) => {
    const deleted = await organizationStaffingApi.remove(id)
    staffingUnits.value = staffingUnits.value.filter((item) => item.id !== id)
    return deleted
  }

  return {
    staffingUnits,
    isLoading,
    loadStaffing,
    createStaffing,
    updateStaffing,
    deleteStaffing,
  }
}
