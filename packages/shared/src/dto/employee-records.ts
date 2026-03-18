export interface EmployeeAttestationDto {
  id: string
  employeeId: string
  categoryCode: string
  attestedAt: string
  nextAttestationAt: string | null
  status: string
  documentName: string | null
  createdAt: string
}

export interface CreateEmployeeAttestationDto {
  categoryCode: string
  attestedAt: string
  nextAttestationAt?: string | null
  status: string
  documentName?: string | null
}

export type UpdateEmployeeAttestationDto = Partial<CreateEmployeeAttestationDto>

export interface EmployeeTrainingDto {
  id: string
  employeeId: string
  programName: string
  providerName: string
  hours: number
  completedAt: string
  nextTrainingAt: string | null
  createdAt: string
}

export interface CreateEmployeeTrainingDto {
  programName: string
  providerName: string
  hours: number
  completedAt: string
  nextTrainingAt?: string | null
}

export type UpdateEmployeeTrainingDto = Partial<CreateEmployeeTrainingDto>
