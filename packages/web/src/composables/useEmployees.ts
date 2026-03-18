import { ref } from 'vue'

import type { CreateEmployeeDto, EmployeeDetailsDto, EmployeeListItemDto, UpdateEmployeeDto } from '@edulens/shared'

import { employeeApi } from '@/api/employees'

export const useEmployees = () => {
  const employees = ref<EmployeeListItemDto[]>([])
  const employee = ref<EmployeeDetailsDto | null>(null)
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

  return {
    employees,
    employee,
    isLoading,
    loadEmployees,
    loadEmployeesByOrganization,
    loadEmployee,
    createEmployee,
    updateEmployee,
  }
}

