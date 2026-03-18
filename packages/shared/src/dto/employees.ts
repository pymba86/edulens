export interface EmployeeListItemDto {
  id: string
  organizationId: string
  fullName: string
  positionName: string
  rate: number
  workloadHours: number
  isPartTime: boolean
  birthDate: string | null
  employmentDate: string
}

export interface EmployeeDetailsDto extends EmployeeListItemDto {
  firstName: string
  lastName: string
  middleName: string | null
  positionId: string
  specialtyId: string | null
  specialtyName: string | null
  dismissalDate: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateEmployeeDto {
  organizationId: string
  firstName: string
  lastName: string
  middleName?: string | null
  birthDate?: string | null
  employmentDate: string
  dismissalDate?: string | null
  positionId: string
  specialtyId?: string | null
  rate: number
  workloadHours: number
  isPartTime?: boolean
}

export type UpdateEmployeeDto = Partial<CreateEmployeeDto>
