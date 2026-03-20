<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import { organizationReferenceApi } from '@/api/references'
import EmployeeDetailsView from '@/components/employees/EmployeeDetailsView.vue'
import { useAudit } from '@/composables/useAudit'
import { useAuth } from '@/composables/useAuth'
import { useEmployees } from '@/composables/useEmployees'

const route = useRoute()
const auth = useAuth()
const employeesState = useEmployees()
const audit = useAudit()
const organizationId = computed(() => route.params.organizationId as string)
const employeeId = computed(() => route.params.employeeId as string)
const canManageEmployees = computed(() =>
  auth.hasCurrentOrganizationAccess(organizationId.value, ['employees_manage_current']))
const canReadAudit = computed(() =>
  auth.hasCurrentOrganizationAccess(organizationId.value, ['audit_read_current']))
const canReadReferences = computed(() =>
  auth.hasCurrentOrganizationAccess(organizationId.value, ['references_read_current']))
const qualificationCategoryLabels = ref<Record<string, string>>({})
const attestationStatusLabels: Record<string, string> = {
  active: 'Действует',
  expiring: 'Истекает',
  expired: 'Просрочена',
}

onMounted(async () => {
  await Promise.all([
    employeesState.loadEmployee(employeeId.value),
    employeesState.loadAttestations(employeeId.value),
    employeesState.loadTrainings(employeeId.value),
    canReadAudit.value ? audit.loadAuditLogs('employee', employeeId.value) : Promise.resolve(),
    canReadReferences.value
      ? organizationReferenceApi.listQualificationCategories().then((items) => {
        qualificationCategoryLabels.value = Object.fromEntries(items.map((item) => [item.code, item.name]))
      })
      : Promise.resolve(),
  ])
})

const pageSubtitle = computed(() => {
  const employee = employeesState.employee.value

  if (!employee) {
    return 'Сотрудник'
  }

  return employee.specialtyName
    ? `${employee.positionName} · ${employee.specialtyName}`
    : employee.positionName
})

const backTo = computed(() => `/organizations/${organizationId.value}/employees`)
const editTo = computed(() => `/organizations/${organizationId.value}/employees/${employeeId.value}/edit`)

const getQualificationCategoryLabel = (code: string) => qualificationCategoryLabels.value[code] ?? code
const getAttestationStatusLabel = (status: string) => attestationStatusLabels[status] ?? status
</script>

<template>
  <EmployeeDetailsView
    :subtitle="pageSubtitle"
    :employee="employeesState.employee.value"
    :attestations="employeesState.attestations.value"
    :trainings="employeesState.trainings.value"
    :audit-logs="audit.auditLogs.value"
    :can-manage-employees="canManageEmployees"
    :can-read-audit="canReadAudit"
    :back-to="backTo"
    :edit-to="editTo"
    :get-qualification-category-label="getQualificationCategoryLabel"
    :get-attestation-status-label="getAttestationStatusLabel"
  />
</template>
