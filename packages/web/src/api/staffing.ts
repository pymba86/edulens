import type { CreateStaffingUnitDto, StaffingUnitDto, UpdateStaffingUnitDto } from '@edulens/shared'

import { httpClient } from './http'

export const createStaffingApi = () => {
  const listByOrganization = (organizationId: string, reportingPeriodId?: string) =>
    httpClient.get<StaffingUnitDto[]>(
      `/staffing/organization/${organizationId}${reportingPeriodId ? `?reportingPeriodId=${reportingPeriodId}` : ''}`,
    )
  const create = (payload: CreateStaffingUnitDto) =>
    httpClient.post<StaffingUnitDto>('/staffing', payload)
  const update = (id: string, payload: UpdateStaffingUnitDto) =>
    httpClient.patch<StaffingUnitDto>(`/staffing/${id}`, payload)
  const remove = (id: string) => httpClient.delete<StaffingUnitDto>(`/staffing/${id}`)

  return {
    listByOrganization,
    create,
    update,
    remove,
  }
}

export const staffingApi = createStaffingApi()
