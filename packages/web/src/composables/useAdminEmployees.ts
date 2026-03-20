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

import { employeeApi } from '@/api/employees'

export const useAdminEmployees = () => {
  const employees = ref<EmployeeListItemDto[]>([])
  const employee = ref<EmployeeDetailsDto | null>(null)
  const attestations = ref<EmployeeAttestationDto[]>([])
  const trainings = ref<EmployeeTrainingDto[]>([])
  const isLoading = ref(false)

  const loadEmployees = async () => {
    isLoading.value = true

    try {
      employees.value = await employeeApi.list()
    } finally {
      isLoading.value = false
    }
  }

  const loadEmployeesByOrganization = async (organizationId: string) => {
    isLoading.value = true

    try {
      employees.value = await employeeApi.listByOrganization(organizationId)
    } finally {
      isLoading.value = false
    }
  }

  const loadEmployee = async (id: string) => {
    isLoading.value = true

    try {
      employee.value = await employeeApi.getById(id)
    } finally {
      isLoading.value = false
    }
  }

  const createEmployee = async (payload: CreateEmployeeDto) => {
    employee.value = await employeeApi.create(payload)
    return employee.value
  }

  const updateEmployee = async (id: string, payload: UpdateEmployeeDto) => {
    employee.value = await employeeApi.update(id, payload)
    return employee.value
  }

  const loadAttestations = async (employeeId: string) => {
    attestations.value = await employeeApi.listAttestations(employeeId)
  }

  const createAttestation = async (employeeId: string, payload: CreateEmployeeAttestationDto) => {
    const created = await employeeApi.createAttestation(employeeId, payload)
    attestations.value = [created, ...attestations.value]
    return created
  }

  const updateAttestation = async (
    employeeId: string,
    attestationId: string,
    payload: UpdateEmployeeAttestationDto,
  ) => {
    const updated = await employeeApi.updateAttestation(employeeId, attestationId, payload)
    attestations.value = attestations.value.map((item) => (item.id === attestationId ? updated : item))
    return updated
  }

  const deleteAttestation = async (employeeId: string, attestationId: string) => {
    const deleted = await employeeApi.deleteAttestation(employeeId, attestationId)
    attestations.value = attestations.value.filter((item) => item.id !== attestationId)
    return deleted
  }

  const loadTrainings = async (employeeId: string) => {
    trainings.value = await employeeApi.listTrainings(employeeId)
  }

  const createTraining = async (employeeId: string, payload: CreateEmployeeTrainingDto) => {
    const created = await employeeApi.createTraining(employeeId, payload)
    trainings.value = [created, ...trainings.value]
    return created
  }

  const updateTraining = async (
    employeeId: string,
    trainingId: string,
    payload: UpdateEmployeeTrainingDto,
  ) => {
    const updated = await employeeApi.updateTraining(employeeId, trainingId, payload)
    trainings.value = trainings.value.map((item) => (item.id === trainingId ? updated : item))
    return updated
  }

  const deleteTraining = async (employeeId: string, trainingId: string) => {
    const deleted = await employeeApi.deleteTraining(employeeId, trainingId)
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
