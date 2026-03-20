<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import EmployeesListView from '@/components/employees/EmployeesListView.vue'
import { useAdminEmployees } from '@/composables/useAdminEmployees'
import { useAuth } from '@/composables/useAuth'
import { useOrganizations } from '@/composables/useOrganizations'

const route = useRoute()
const auth = useAuth()
const organizationId = computed(() => route.params.organizationId as string)
const employeesState = useAdminEmployees()
const organizationsState = useOrganizations('admin')
const canManageEmployees = computed(() => auth.hasAllPermission('employees_manage_all'))

onMounted(async () => {
  await Promise.all([
    organizationsState.loadOrganization(organizationId.value),
    employeesState.loadEmployeesByOrganization(organizationId.value),
  ])
})

const pageTitle = computed(() => organizationsState.organization.value?.name ?? 'Сотрудники организации')
const pageSubtitle = 'Полный список кадровых карточек организации'
const detailsBasePath = computed(() => `/admin/organizations/${organizationId.value}/employees`)
const headerActions = computed(() => {
  const actions: Array<{
    label: string
    to: string
    variant?: 'primary' | 'secondary'
  }> = [
    {
      label: 'К организации',
      to: `/admin/organizations/${organizationId.value}`,
      variant: 'secondary' as const,
    },
  ]

  if (canManageEmployees.value) {
    actions.push({
      label: 'Новый сотрудник',
      to: `${detailsBasePath.value}/new`,
    })
  }

  return actions
})
</script>

<template>
  <EmployeesListView
    :title="pageTitle"
    :subtitle="pageSubtitle"
    :employees="employeesState.employees.value"
    :details-base-path="detailsBasePath"
    :header-actions="headerActions"
  />
</template>
