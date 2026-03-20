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

const createEmployeeApi = (basePath: string) => {
  const list = () => httpClient.get<EmployeeListItemDto[]>(basePath)
  const getById = (id: string) => httpClient.get<EmployeeDetailsDto>(`${basePath}/${id}`)
  const listByOrganization = (organizationId: string) =>
    httpClient.get<EmployeeListItemDto[]>(`${basePath}/by-organization/${organizationId}`)
  const create = (payload: CreateEmployeeDto) => httpClient.post<EmployeeDetailsDto>(basePath, payload)
  const update = (id: string, payload: UpdateEmployeeDto) =>
    httpClient.patch<EmployeeDetailsDto>(`${basePath}/${id}`, payload)
  const listAttestations = (employeeId: string) =>
    httpClient.get<EmployeeAttestationDto[]>(`${basePath}/${employeeId}/attestations`)
  const createAttestation = (employeeId: string, payload: CreateEmployeeAttestationDto) =>
    httpClient.post<EmployeeAttestationDto>(`${basePath}/${employeeId}/attestations`, payload)
  const updateAttestation = (employeeId: string, attestationId: string, payload: UpdateEmployeeAttestationDto) =>
    httpClient.patch<EmployeeAttestationDto>(`${basePath}/${employeeId}/attestations/${attestationId}`, payload)
  const deleteAttestation = (employeeId: string, attestationId: string) =>
    httpClient.delete<EmployeeAttestationDto>(`${basePath}/${employeeId}/attestations/${attestationId}`)
  const listTrainings = (employeeId: string) =>
    httpClient.get<EmployeeTrainingDto[]>(`${basePath}/${employeeId}/trainings`)
  const createTraining = (employeeId: string, payload: CreateEmployeeTrainingDto) =>
    httpClient.post<EmployeeTrainingDto>(`${basePath}/${employeeId}/trainings`, payload)
  const updateTraining = (employeeId: string, trainingId: string, payload: UpdateEmployeeTrainingDto) =>
    httpClient.patch<EmployeeTrainingDto>(`${basePath}/${employeeId}/trainings/${trainingId}`, payload)
  const deleteTraining = (employeeId: string, trainingId: string) =>
    httpClient.delete<EmployeeTrainingDto>(`${basePath}/${employeeId}/trainings/${trainingId}`)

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

export const employeeApi = createEmployeeApi('/employees')
export const organizationEmployeeApi = createEmployeeApi('/org/employees')
