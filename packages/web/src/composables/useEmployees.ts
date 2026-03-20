import { ref } from 'vue'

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

import { organizationEmployeeApi } from '@/api/employees'

export const useEmployees = () => {
  const employees = ref<EmployeeListItemDto[]>([])
  const employee = ref<EmployeeDetailsDto | null>(null)
  const attestations = ref<EmployeeAttestationDto[]>([])
  const trainings = ref<EmployeeTrainingDto[]>([])
  const isLoading = ref(false)

  const loadEmployees = async () => {
    isLoading.value = true

    try {
      employees.value = await organizationEmployeeApi.list()
    } finally {
      isLoading.value = false
    }
  }

  const loadEmployeesByOrganization = async (organizationId: string) => {
    isLoading.value = true

    try {
      employees.value = await organizationEmployeeApi.listByOrganization(organizationId)
    } finally {
      isLoading.value = false
    }
  }

  const loadEmployee = async (id: string) => {
    isLoading.value = true

    try {
      employee.value = await organizationEmployeeApi.getById(id)
    } finally {
      isLoading.value = false
    }
  }

  const createEmployee = async (payload: CreateEmployeeDto) => {
    employee.value = await organizationEmployeeApi.create(payload)
    return employee.value
  }

  const updateEmployee = async (id: string, payload: UpdateEmployeeDto) => {
    employee.value = await organizationEmployeeApi.update(id, payload)
    return employee.value
  }

  const loadAttestations = async (employeeId: string) => {
    attestations.value = await organizationEmployeeApi.listAttestations(employeeId)
  }

  const createAttestation = async (employeeId: string, payload: CreateEmployeeAttestationDto) => {
    const created = await organizationEmployeeApi.createAttestation(employeeId, payload)
    attestations.value = [created, ...attestations.value]
    return created
  }

  const updateAttestation = async (
    employeeId: string,
    attestationId: string,
    payload: UpdateEmployeeAttestationDto,
  ) => {
    const updated = await organizationEmployeeApi.updateAttestation(employeeId, attestationId, payload)
    attestations.value = attestations.value.map((item) => (item.id === attestationId ? updated : item))
    return updated
  }

  const deleteAttestation = async (employeeId: string, attestationId: string) => {
    const deleted = await organizationEmployeeApi.deleteAttestation(employeeId, attestationId)
    attestations.value = attestations.value.filter((item) => item.id !== attestationId)
    return deleted
  }

  const loadTrainings = async (employeeId: string) => {
    trainings.value = await organizationEmployeeApi.listTrainings(employeeId)
  }

  const createTraining = async (employeeId: string, payload: CreateEmployeeTrainingDto) => {
    const created = await organizationEmployeeApi.createTraining(employeeId, payload)
    trainings.value = [created, ...trainings.value]
    return created
  }

  const updateTraining = async (
    employeeId: string,
    trainingId: string,
    payload: UpdateEmployeeTrainingDto,
  ) => {
    const updated = await organizationEmployeeApi.updateTraining(employeeId, trainingId, payload)
    trainings.value = trainings.value.map((item) => (item.id === trainingId ? updated : item))
    return updated
  }

  const deleteTraining = async (employeeId: string, trainingId: string) => {
    const deleted = await organizationEmployeeApi.deleteTraining(employeeId, trainingId)
    trainings.value = trainings.value.filter((item) => item.id !== trainingId)
    return deleted
  }

  return {
    employees,
    employee,
    attestations,
    trainings,
    isLoading,
    loadEmployees,
    loadEmployeesByOrganization,
    loadEmployee,
    createEmployee,
    updateEmployee,
    loadAttestations,
    createAttestation,
    updateAttestation,
    deleteAttestation,
    loadTrainings,
    createTraining,
    updateTraining,
    deleteTraining,
  }
}
