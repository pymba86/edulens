import type {
  CreateEmployeeAttestationDto,
  CreateEmployeeDto,
  CreateEmployeeTrainingDto,
  EmployeeAttestationDto,
  EmployeeDetailsDto,
  EmployeeListItemDto,
  EmployeeTrainingDto,
  UpdateEmployeeAttestationDto,
  UpdateEmployeeDto,
  UpdateEmployeeTrainingDto,
} from '@edulens/shared'

import { httpClient } from './http'

export const createEmployeeApi = () => {
  const list = () => httpClient.get<EmployeeListItemDto[]>('/employees')
  const getById = (id: string) => httpClient.get<EmployeeDetailsDto>(`/employees/${id}`)
  const listByOrganization = (organizationId: string) =>
    httpClient.get<EmployeeListItemDto[]>(`/employees/by-organization/${organizationId}`)
  const create = (payload: CreateEmployeeDto) => httpClient.post<EmployeeDetailsDto>('/employees', payload)
  const update = (id: string, payload: UpdateEmployeeDto) =>
    httpClient.patch<EmployeeDetailsDto>(`/employees/${id}`, payload)
  const listAttestations = (employeeId: string) =>
    httpClient.get<EmployeeAttestationDto[]>(`/employees/${employeeId}/attestations`)
  const createAttestation = (employeeId: string, payload: CreateEmployeeAttestationDto) =>
    httpClient.post<EmployeeAttestationDto>(`/employees/${employeeId}/attestations`, payload)
  const updateAttestation = (employeeId: string, attestationId: string, payload: UpdateEmployeeAttestationDto) =>
    httpClient.patch<EmployeeAttestationDto>(`/employees/${employeeId}/attestations/${attestationId}`, payload)
  const deleteAttestation = (employeeId: string, attestationId: string) =>
    httpClient.delete<EmployeeAttestationDto>(`/employees/${employeeId}/attestations/${attestationId}`)
  const listTrainings = (employeeId: string) =>
    httpClient.get<EmployeeTrainingDto[]>(`/employees/${employeeId}/trainings`)
  const createTraining = (employeeId: string, payload: CreateEmployeeTrainingDto) =>
    httpClient.post<EmployeeTrainingDto>(`/employees/${employeeId}/trainings`, payload)
  const updateTraining = (employeeId: string, trainingId: string, payload: UpdateEmployeeTrainingDto) =>
    httpClient.patch<EmployeeTrainingDto>(`/employees/${employeeId}/trainings/${trainingId}`, payload)
  const deleteTraining = (employeeId: string, trainingId: string) =>
    httpClient.delete<EmployeeTrainingDto>(`/employees/${employeeId}/trainings/${trainingId}`)

  return {
    list,
    getById,
    listByOrganization,
    create,
    update,
    listAttestations,
    createAttestation,
    updateAttestation,
    deleteAttestation,
    listTrainings,
    createTraining,
    updateTraining,
    deleteTraining,
  }
}

export const employeeApi = createEmployeeApi()
