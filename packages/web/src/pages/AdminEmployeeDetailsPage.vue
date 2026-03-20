<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import { globalReferenceApi } from '@/api/references'
import EmployeeDetailsView from '@/components/employees/EmployeeDetailsView.vue'
import { useAdminAudit } from '@/composables/useAdminAudit'
import { useAdminEmployees } from '@/composables/useAdminEmployees'
import { useAuth } from '@/composables/useAuth'
import { useOrganizations } from '@/composables/useOrganizations'

const route = useRoute()
const auth = useAuth()
const employeesState = useAdminEmployees()
const organizationsState = useOrganizations('admin')
const audit = useAdminAudit()
const organizationId = computed(() => route.params.organizationId as string)
const employeeId = computed(() => route.params.employeeId as string)
const canManageEmployees = computed(() => auth.hasAllPermission('employees_manage_all'))
const canReadAudit = computed(() => auth.hasAllPermission('audit_read_all'))
const canReadReferences = computed(() =>
  auth.hasAnyAllPermission(['references_read_all', 'references_manage_all']))
const qualificationCategoryLabels = ref<Record<string, string>>({})
const attestationStatusLabels: Record<string, string> = {
  active: 'Действует',
  expiring: 'Истекает',
  expired: 'Просрочена',
}

onMounted(async () => {
  await Promise.all([
    organizationsState.loadOrganization(organizationId.value),
    employeesState.loadEmployee(employeeId.value),
    employeesState.loadAttestations(employeeId.value),
    employeesState.loadTrainings(employeeId.value),
    canReadAudit.value ? audit.loadAuditLogs('employee', employeeId.value) : Promise.resolve(),
    canReadReferences.value
      ? globalReferenceApi.listQualificationCategories().then((items) => {
        qualificationCategoryLabels.value = Object.fromEntries(items.map((item) => [item.code, item.name]))
      })
      : Promise.resolve(),
  ])
})

const pageSubtitle = computed(() => {
  const organizationName = organizationsState.organization.value?.name ?? 'Организация'
  const positionName = employeesState.employee.value?.positionName ?? 'Сотрудник'

  return `${organizationName} · ${positionName}`
})

const backTo = computed(() => `/admin/organizations/${organizationId.value}/employees`)
const editTo = computed(() => `/admin/organizations/${organizationId.value}/employees/${employeeId.value}/edit`)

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
