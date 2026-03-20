import type { CreateStaffingUnitDto, StaffingUnitDto, UpdateStaffingUnitDto } from '@edulens/shared'

import { httpClient } from './http'

const createStaffingApi = (basePath: string) => {
  const listByOrganization = (organizationId: string, reportingPeriodId?: string) =>
    httpClient.get<StaffingUnitDto[]>(
      `${basePath}/organization/${organizationId}${reportingPeriodId ? `?reportingPeriodId=${reportingPeriodId}` : ''}`,
    )
  const create = (payload: CreateStaffingUnitDto) =>
    httpClient.post<StaffingUnitDto>(basePath, payload)
  const update = (id: string, payload: UpdateStaffingUnitDto) =>
    httpClient.patch<StaffingUnitDto>(`${basePath}/${id}`, payload)
  const remove = (id: string) => httpClient.delete<StaffingUnitDto>(`${basePath}/${id}`)

  return {
    listByOrganization,
    create,
    update,
    remove,
  }
}

export const staffingApi = createStaffingApi('/staffing')
export const organizationStaffingApi = createStaffingApi('/org/staffing')
