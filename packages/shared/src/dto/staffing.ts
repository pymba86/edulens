export interface StaffingUnitDto {
  id: string
  organizationId: string
  reportingPeriodId: string
  positionId: string
  positionName: string
  plannedUnits: number
  occupiedUnits: number
  vacancyUnits: number
  partTimeUnits: number
  createdAt: string
}

export interface CreateStaffingUnitDto {
  organizationId: string
  reportingPeriodId: string
  positionId: string
  plannedUnits: number
  occupiedUnits: number
  vacancyUnits: number
  partTimeUnits: number
}

export type UpdateStaffingUnitDto = Partial<CreateStaffingUnitDto>
